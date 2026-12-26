import { createClient } from "npm:@supabase/supabase-js@2";

const EXPO_PUSH_SEND_URL = "https://exp.host/--/api/v2/push/send";
const MAX_BATCH_SIZE = 100;
const MAX_TITLE_LENGTH = 120;
const MAX_BODY_LENGTH = 1000;

const ALLOWED_SCREENS = new Set([
  "notifications",
  "notification",
  "schedule",
  "pets",
  "reminders",
]);

const corsHeaders: Record<string, string> = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

interface ExpoPushTicket {
  status: "ok" | "error";
  id?: string;
  message?: string;
  details?: {
    error?: string;
  };
}

interface ExpoPushResponse {
  data?: ExpoPushTicket[] | ExpoPushTicket;
  errors?: Array<{ code?: string; message?: string }>;
}

interface PushTicketResult {
  index: number;
  status: "ok" | "error";
  ticketId?: string;
  errorCode?: string;
  message?: string;
}

function jsonResponse(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders,
      "Content-Type": "application/json",
    },
  });
}

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

Deno.serve(async (req: Request): Promise<Response> => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { status: 200, headers: corsHeaders });
  }

  if (req.method !== "POST") {
    return jsonResponse({ error: "Metode HTTP tidak diizinkan." }, 405);
  }

  const expoAccessToken = Deno.env.get("EXPO_ACCESS_TOKEN")?.trim();
  if (!expoAccessToken) {
    return jsonResponse(
      {
        error:
          "Layanan remote push belum dikonfigurasi di server. Hubungi administrator.",
      },
      503,
    );
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL")?.trim();
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY")?.trim();
  if (!supabaseUrl || !supabaseAnonKey) {
    return jsonResponse(
      {
        error: "Konfigurasi server Supabase belum lengkap.",
      },
      500,
    );
  }

  const authHeader = req.headers.get("Authorization") ?? "";
  if (!authHeader.startsWith("Bearer ")) {
    return jsonResponse(
      { error: "Header Authorization Bearer diperlukan." },
      401,
    );
  }

  const jwt = authHeader.slice("Bearer ".length).trim();
  if (!jwt) {
    return jsonResponse({ error: "Token autentikasi tidak valid." }, 401);
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: {
      headers: {
        Authorization: `Bearer ${jwt}`,
      },
    },
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(jwt);

  if (authError || !user) {
    return jsonResponse(
      { error: "Sesi login tidak valid atau telah berakhir." },
      401,
    );
  }

  let rawBody: unknown;
  try {
    rawBody = await req.json();
  } catch {
    return jsonResponse({ error: "Format body JSON tidak valid." }, 400);
  }

  if (!isPlainObject(rawBody)) {
    return jsonResponse({ error: "Body request harus berupa objek JSON." }, 400);
  }

  if ("userId" in rawBody || "user_id" in rawBody) {
    return jsonResponse(
      {
        error:
          "Parameter userId tidak diizinkan. Target penerima ditentukan dari sesi login.",
      },
      400,
    );
  }

  const title = typeof rawBody.title === "string" ? rawBody.title.trim() : "";
  const body = typeof rawBody.body === "string" ? rawBody.body.trim() : "";

  if (!title || !body) {
    return jsonResponse(
      { error: "Judul dan isi notifikasi wajib diisi." },
      400,
    );
  }

  if (title.length > MAX_TITLE_LENGTH) {
    return jsonResponse(
      { error: `Judul notifikasi maksimal ${MAX_TITLE_LENGTH} karakter.` },
      400,
    );
  }

  if (body.length > MAX_BODY_LENGTH) {
    return jsonResponse(
      { error: `Isi notifikasi maksimal ${MAX_BODY_LENGTH} karakter.` },
      400,
    );
  }

  const safeData: Record<string, unknown> = {};
  if (rawBody.data !== undefined) {
    if (!isPlainObject(rawBody.data)) {
      return jsonResponse(
        { error: "Field data harus berupa objek JSON." },
        400,
      );
    }

    if ("screen" in rawBody.data && rawBody.data.screen !== undefined) {
      if (
        typeof rawBody.data.screen !== "string" ||
        !ALLOWED_SCREENS.has(rawBody.data.screen)
      ) {
        return jsonResponse(
          { error: "Nilai data.screen tidak diizinkan." },
          400,
        );
      }
      safeData.screen = rawBody.data.screen;
    }

    if (typeof rawBody.data.source === "string") {
      safeData.source = rawBody.data.source.slice(0, 64);
    }

    if (typeof rawBody.data.sentAt === "string") {
      safeData.sentAt = rawBody.data.sentAt.slice(0, 64);
    }
  }

  // Query dijalankan dengan JWT user sehingga RLS tabel push_tokens tetap berlaku.
  const { data: tokenRows, error: tokenError } = await supabase
    .from("push_tokens")
    .select("expo_push_token")
    .eq("user_id", user.id);

  if (tokenError) {
    console.error("Gagal membaca push_tokens untuk user terautentikasi.");
    return jsonResponse(
      { error: "Gagal memuat perangkat terdaftar." },
      500,
    );
  }

  const tokens = (tokenRows ?? [])
    .map((row: { expo_push_token?: unknown }) =>
      typeof row.expo_push_token === "string"
        ? row.expo_push_token.trim()
        : "",
    )
    .filter((value: string) => value.length > 0);

  if (tokens.length === 0) {
    return jsonResponse(
      {
        error:
          "Belum ada perangkat terdaftar untuk akun ini. Daftarkan perangkat terlebih dahulu.",
      },
      404,
    );
  }

  const results: PushTicketResult[] = [];
  let sent = 0;
  let failed = 0;

  for (let start = 0; start < tokens.length; start += MAX_BATCH_SIZE) {
    const batchTokens = tokens.slice(start, start + MAX_BATCH_SIZE);
    const messages = batchTokens.map((to: string) => ({
      to,
      sound: "default",
      title,
      body,
      data: safeData,
      priority: "high",
      channelId: "default",
    }));

    let expoResponse: Response;
    try {
      expoResponse = await fetch(EXPO_PUSH_SEND_URL, {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
          Authorization: `Bearer ${expoAccessToken}`,
        },
        body: JSON.stringify(messages),
      });
    } catch {
      for (let offset = 0; offset < batchTokens.length; offset++) {
        failed++;
        results.push({
          index: start + offset + 1,
          status: "error",
          errorCode: "NETWORK_ERROR",
          message: "Gagal menghubungi Expo Push Service untuk batch ini.",
        });
      }
      continue;
    }

    if (!expoResponse.ok) {
      const batchErrorMessage = `Expo Push Service merespons HTTP ${expoResponse.status}.`;
      for (let offset = 0; offset < batchTokens.length; offset++) {
        failed++;
        results.push({
          index: start + offset + 1,
          status: "error",
          errorCode: `HTTP_${expoResponse.status}`,
          message: batchErrorMessage,
        });
      }
      continue;
    }

    let rawPayload: unknown;
    try {
      rawPayload = await expoResponse.json();
    } catch {
      for (let offset = 0; offset < batchTokens.length; offset++) {
        failed++;
        results.push({
          index: start + offset + 1,
          status: "error",
          errorCode: "INVALID_RESPONSE",
          message: "Respons Expo Push Service bukan JSON yang valid.",
        });
      }
      continue;
    }

    if (!isPlainObject(rawPayload)) {
      for (let offset = 0; offset < batchTokens.length; offset++) {
        failed++;
        results.push({
          index: start + offset + 1,
          status: "error",
          errorCode: "INVALID_RESPONSE",
          message: "Format respons Expo Push Service tidak valid.",
        });
      }
      continue;
    }

    const payload = rawPayload as ExpoPushResponse;
    const tickets = Array.isArray(payload.data)
      ? payload.data
      : payload.data && isPlainObject(payload.data)
        ? [payload.data]
        : [];

    const apiErrorDetail = Array.isArray(payload.errors)
      ? payload.errors
          .map((item) => item.message || item.code)
          .filter(Boolean)
          .join(", ")
      : "";

    for (let offset = 0; offset < batchTokens.length; offset++) {
      const ticket = tickets[offset];
      const index = start + offset + 1;

      if (!ticket || !isPlainObject(ticket)) {
        failed++;
        results.push({
          index,
          status: "error",
          errorCode: tickets.length === 0 ? "INVALID_RESPONSE" : "MISSING_TICKET",
          message:
            apiErrorDetail ||
            "Expo tidak mengembalikan tiket valid untuk perangkat ini.",
        });
        continue;
      }

      if (ticket.status === "ok") {
        sent++;
        results.push({
          index,
          status: "ok",
          ...(typeof ticket.id === "string" && ticket.id
            ? { ticketId: ticket.id }
            : {}),
        });
      } else {
        failed++;
        results.push({
          index,
          status: "error",
          errorCode: ticket.details?.error || "PUSH_TICKET_ERROR",
          message:
            ticket.message ||
            ticket.details?.error ||
            "Expo menolak pengiriman notifikasi.",
        });
      }
    }
  }

  return jsonResponse(
    {
      totalTokens: tokens.length,
      sent,
      failed,
      receiptVerification: "not_implemented",
      results,
    },
    200,
  );
});
