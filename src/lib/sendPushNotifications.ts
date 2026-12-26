import { supabase } from "./supabase";

export type AllowedPushScreen =
  | "notifications"
  | "notification"
  | "schedule"
  | "pets"
  | "reminders";

export interface PushNotificationParams {
  title: string;
  body: string;
  data?: {
    screen?: AllowedPushScreen;
    source?: string;
    sentAt?: string;
  };
}

export interface PushTicketResult {
  index: number;
  status: "ok" | "error";
  ticketId?: string;
  errorCode?: string;
  message?: string;
}

export interface SendPushResult {
  totalTokens: number;
  sent: number;
  failed: number;
  receiptVerification: "not_implemented";
  results: PushTicketResult[];
}

async function extractFunctionErrorMessage(error: unknown): Promise<string> {
  if (error && typeof error === "object" && "context" in error) {
    const context = (error as { context?: unknown }).context;
    if (
      context &&
      typeof context === "object" &&
      "clone" in context &&
      typeof (context as { clone?: unknown }).clone === "function"
    ) {
      try {
        const cloned = (context as { clone: () => unknown }).clone();
        if (
          cloned &&
          typeof cloned === "object" &&
          "json" in cloned &&
          typeof (cloned as { json?: unknown }).json === "function"
        ) {
          const payload = (await (
            cloned as { json: () => Promise<unknown> }
          ).json()) as { error?: unknown } | null;
          if (typeof payload?.error === "string" && payload.error.trim()) {
            return payload.error.trim();
          }
        }
      } catch {
        // Abaikan kegagalan parsing JSON response error dan lanjut ke fallback.
      }
    }
  }

  if (error instanceof Error && error.message.trim()) {
    return error.message;
  }

  return "Gagal mengirim push notification melalui server.";
}

export async function sendPushNotification({
  title,
  body,
  data = {},
}: PushNotificationParams): Promise<SendPushResult> {
  const cleanTitle = title.trim();
  const cleanBody = body.trim();

  if (!cleanTitle || !cleanBody) {
    throw new Error("Judul dan isi notifikasi wajib diisi.");
  }

  const { data: result, error } = await supabase.functions.invoke<SendPushResult>(
    "send-push",
    {
      body: {
        title: cleanTitle,
        body: cleanBody,
        data,
      },
    },
  );

  if (error) {
    throw new Error(await extractFunctionErrorMessage(error));
  }

  if (!result || !Array.isArray(result.results)) {
    throw new Error("Respons server push notification tidak valid.");
  }

  return result;
}
