import { supabase } from "./supabase";

interface PushNotificationParams {
  userId: string;
  title: string;
  body: string;
  data?: Record<string, unknown>;
}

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

export async function sendPushNotification({
  userId,
  title,
  body,
  data = {},
}: PushNotificationParams): Promise<ExpoPushTicket[]> {
  if (!userId) throw new Error("User ID tidak ditemukan.");
  if (!title.trim() || !body.trim()) {
    throw new Error("Judul dan isi notifikasi wajib diisi.");
  }

  const { data: tokenRows, error: tokenError } = await supabase
    .from("push_tokens")
    .select("expo_push_token")
    .eq("user_id", userId);

  if (tokenError) throw tokenError;

  const tokens = (tokenRows ?? [])
    .map((item) => item.expo_push_token)
    .filter((value): value is string => typeof value === "string" && value.length > 0);

  if (tokens.length === 0) {
    throw new Error(
      "Belum ada Push Token untuk akun ini. Daftarkan perangkat terlebih dahulu."
    );
  }

  const messages = tokens.map((to) => ({
    to,
    sound: "default",
    title: title.trim(),
    body: body.trim(),
    data,
    priority: "high",
    channelId: "default",
  }));

  const allTickets: ExpoPushTicket[] = [];

  // Expo menerima batch maksimal 100 pesan per request.
  for (let index = 0; index < messages.length; index += 100) {
    const batch = messages.slice(index, index + 100);

    const response = await fetch("https://exp.host/--/api/v2/push/send", {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Accept-encoding": "gzip, deflate",
        "Content-Type": "application/json",
      },
      body: JSON.stringify(batch),
    });

    if (!response.ok) {
      throw new Error(
        `Expo Push Service gagal merespons (HTTP ${response.status}).`
      );
    }

    const result = (await response.json()) as ExpoPushResponse;
    const tickets = Array.isArray(result.data)
      ? result.data
      : result.data
        ? [result.data]
        : [];

    if (tickets.length === 0) {
      const detail = result.errors?.map((item) => item.message).filter(Boolean).join(", ");
      throw new Error(detail || "Expo tidak mengembalikan tiket pengiriman.");
    }

    allTickets.push(...tickets);
  }

  const failedTickets = allTickets.filter((ticket) => ticket.status === "error");

  if (failedTickets.length > 0) {
    const reason = failedTickets
      .map((ticket) => ticket.details?.error || ticket.message || "Unknown error")
      .join(", ");
    throw new Error(`Expo menolak pengiriman push: ${reason}`);
  }

  return allTickets;
}
