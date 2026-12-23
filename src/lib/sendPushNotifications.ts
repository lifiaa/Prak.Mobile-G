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

interface ExpoPushReceipt {
  status: "ok" | "error";
  message?: string;
  details?: {
    error?: string;
  };
}

interface ExpoReceiptResponse {
  data?: Record<string, ExpoPushReceipt>;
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
    .filter(
      (value): value is string => typeof value === "string" && value.length > 0,
    );

  if (tokens.length === 0) {
    throw new Error(
      "Belum ada Push Token untuk akun ini. Daftarkan perangkat terlebih dahulu.",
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
        `Expo Push Service gagal merespons (HTTP ${response.status}).`,
      );
    }

    const result = (await response.json()) as ExpoPushResponse;

    const tickets = Array.isArray(result.data)
      ? result.data
      : result.data
        ? [result.data]
        : [];

    if (tickets.length === 0) {
      const detail = result.errors
        ?.map((item) => item.message)
        .filter(Boolean)
        .join(", ");

      throw new Error(detail || "Expo tidak mengembalikan tiket pengiriman.");
    }

    allTickets.push(...tickets);
  }

  const failedTickets = allTickets.filter(
    (ticket) => ticket.status === "error",
  );

  if (failedTickets.length > 0) {
    const reason = failedTickets
      .map(
        (ticket) => ticket.details?.error || ticket.message || "Unknown error",
      )
      .join(", ");

    throw new Error(`Expo menolak pengiriman push: ${reason}`);
  }

  return allTickets;
}

// Memeriksa receipt berdasarkan ID tiket dari Expo.
export async function checkPushReceipts(tickets: ExpoPushTicket[]): Promise<{
  successful: number;
  failed: string[];
  pending: number;
}> {
  const receiptIds = tickets
    .map((ticket) => ticket.id)
    .filter((id): id is string => Boolean(id));

  if (receiptIds.length === 0) {
    throw new Error("Tidak ada Receipt ID untuk diperiksa.");
  }

  let successful = 0;
  let pending = 0;
  const failed: string[] = [];

  for (let index = 0; index < receiptIds.length; index += 1000) {
    const batch = receiptIds.slice(index, index + 1000);

    const response = await fetch(
      "https://exp.host/--/api/v2/push/getReceipts",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: batch }),
      },
    );

    if (!response.ok) {
      throw new Error(
        `Gagal memeriksa Push Receipt (HTTP ${response.status}).`,
      );
    }

    const result = (await response.json()) as ExpoReceiptResponse;

    for (const id of batch) {
      const receipt = result.data?.[id];

      if (!receipt) {
        pending++;
      } else if (receipt.status === "ok") {
        successful++;
      } else {
        failed.push(
          `${receipt.details?.error || "PushError"}: ${
            receipt.message || "Pengiriman gagal."
          }`,
        );
      }
    }
  }

  return { successful, failed, pending };
}
