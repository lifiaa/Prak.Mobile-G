import * as Notifications from "expo-notifications";
import * as Device from "expo-device";
import Constants from "expo-constants";
import { Platform } from "react-native";
import { supabase } from "./supabase";

// Menampilkan notifikasi ketika aplikasi sedang terbuka
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// ==========================================
// 1. REGISTER EXPO PUSH TOKEN
// ==========================================

export async function registerForPushNotifications() {
  if (!Device.isDevice) {
    throw new Error("Gunakan perangkat fisik untuk push notification.");
  }

  const {
    data: { user },
    error: userError,
  } = await supabase.auth.getUser();

  if (userError) throw userError;
  if (!user) throw new Error("Pengguna belum login.");

  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("default", {
      name: "PetCare Notifications",
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
      lightColor: "#82917B",
    });
  }

  const { status: currentStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = currentStatus;

  if (currentStatus !== "granted") {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error("Izin notifikasi belum diberikan.");
  }

  const projectId =
    Constants.easConfig?.projectId ??
    Constants.expoConfig?.extra?.eas?.projectId;

  if (!projectId) {
    throw new Error("EAS Project ID tidak ditemukan.");
  }

  const tokenResponse = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  const expoPushToken = tokenResponse.data;

  const { error } = await supabase
    .from("push_tokens")
    .upsert(
      {
        user_id: user.id,
        expo_push_token: expoPushToken,
        platform: Platform.OS,
        updated_at: new Date().toISOString(),
      },
      {
        onConflict: "user_id,expo_push_token",
      }
    );

  if (error) throw error;

  console.log("Push Token berhasil didaftarkan:", expoPushToken);

  return expoPushToken;
}

// ==========================================
// 2. SEND REMOTE PUSH NOTIFICATION
// ==========================================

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

  const { data: tokenRows, error } = await supabase
    .from("push_tokens")
    .select("expo_push_token")
    .eq("user_id", userId);

  if (error) throw error;

  const tokens = (tokenRows ?? [])
    .map((item) => item.expo_push_token)
    .filter(
      (token): token is string =>
        typeof token === "string" && token.length > 0
    );

  if (tokens.length === 0) {
    throw new Error("Push Token belum terdaftar.");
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

  for (let i = 0; i < messages.length; i += 100) {
    const response = await fetch(
      "https://exp.host/--/api/v2/push/send",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Accept-encoding": "gzip, deflate",
          "Content-Type": "application/json",
        },
        body: JSON.stringify(messages.slice(i, i + 100)),
      }
    );

    if (!response.ok) {
      throw new Error(`Expo HTTP Error: ${response.status}`);
    }

    const result = (await response.json()) as ExpoPushResponse;

    const tickets = Array.isArray(result.data)
      ? result.data
      : result.data
        ? [result.data]
        : [];

    if (tickets.length === 0) {
      throw new Error("Expo tidak memberikan tiket pengiriman.");
    }

    allTickets.push(...tickets);
  }

  const failed = allTickets.filter(
    (ticket) => ticket.status === "error"
  );

  if (failed.length > 0) {
    throw new Error(
      failed.map((ticket) => ticket.message || ticket.details?.error).join(", ")
    );
  }

  return allTickets;
}

// ==========================================
// 3. CHECK PUSH RECEIPTS
// ==========================================

interface ExpoReceipt {
  status: "ok" | "error";
  message?: string;
  details?: {
    error?: string;
  };
}

interface ExpoReceiptResponse {
  data?: Record<string, ExpoReceipt>;
}

export async function checkPushReceipts(
  tickets: ExpoPushTicket[]
) {
  const ids = tickets
    .map((ticket) => ticket.id)
    .filter((id): id is string => Boolean(id));

  if (ids.length === 0) {
    throw new Error("Receipt ID tidak ditemukan.");
  }

  let successful = 0;
  let pending = 0;
  const failed: string[] = [];

  for (let i = 0; i < ids.length; i += 1000) {
    const batch = ids.slice(i, i + 1000);

    const response = await fetch(
      "https://exp.host/--/api/v2/push/getReceipts",
      {
        method: "POST",
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ ids: batch }),
      }
    );

    if (!response.ok) {
      throw new Error(`Receipt HTTP Error: ${response.status}`);
    }

    const result =
      (await response.json()) as ExpoReceiptResponse;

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
          }`
        );
      }
    }
  }

  return { successful, failed, pending };
}
