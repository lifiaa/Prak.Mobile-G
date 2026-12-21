import { useCallback, useEffect, useRef } from "react";
import * as Notifications from "expo-notifications";
import { useRouter } from "expo-router";
import { supabase } from "../lib/supabase";

type NotificationData = {
  screen?: string;
  petId?: string;
  scheduleId?: string;
  [key: string]: unknown;
};

export function useNotificationListeners() {
  const router = useRouter();
  const handledResponses = useRef<Set<string>>(new Set());

  const navigateFromNotification = useCallback(
    (data: NotificationData) => {
      switch (data?.screen) {
        case "schedule":
          router.push("/schedule");
          return;
        case "pets":
          router.push("/pets");
          return;
        case "reminders":
          router.push("/reminders");
          return;
        case "notifications":
        case "notification":
        default:
          router.push("/notifications");
      }
    },
    [router]
  );

  useEffect(() => {
    let isMounted = true;

    // Simpan notifikasi yang diterima saat aplikasi sedang terbuka.
    const receivedSubscription =
      Notifications.addNotificationReceivedListener(async (notification) => {
        const content = notification.request.content;
        const notificationData = content.data as NotificationData;

        try {
          const {
            data: { user },
            error: userError,
          } = await supabase.auth.getUser();

          if (userError) throw userError;
          if (!user || !isMounted) return;

          const { error: insertError } = await supabase
            .from("notifications")
            .insert({
              user_id: user.id,
              title: content.title || "Notifikasi PetCare+",
              body: content.body || "",
              data: notificationData,
            });

          if (insertError) {
            console.warn("Gagal menyimpan notifikasi:", insertError.message);
          }
        } catch (error) {
          console.warn("Gagal memproses notifikasi masuk:", error);
        }
      });

    // Navigasi ketika pengguna menekan notifikasi dari foreground/background.
    const responseSubscription =
      Notifications.addNotificationResponseReceivedListener((response) => {
        const requestId = response.notification.request.identifier;

        if (handledResponses.current.has(requestId)) return;
        handledResponses.current.add(requestId);

        const data = response.notification.request.content
          .data as NotificationData;

        navigateFromNotification(data ?? {});
      });

    // Tangani notifikasi yang membuka aplikasi dari kondisi tertutup (cold start).
    const handleInitialNotification = async () => {
      try {
        const response =
          await Notifications.getLastNotificationResponseAsync();

        if (!response || !isMounted) return;

        const requestId = response.notification.request.identifier;
        if (handledResponses.current.has(requestId)) return;

        handledResponses.current.add(requestId);

        const data = response.notification.request.content
          .data as NotificationData;

        navigateFromNotification(data ?? {});
        await Notifications.clearLastNotificationResponseAsync();
      } catch (error) {
        console.warn("Gagal menangani notifikasi terakhir:", error);
      }
    };

    void handleInitialNotification();

    return () => {
      isMounted = false;
      receivedSubscription.remove();
      responseSubscription.remove();
    };
  }, [navigateFromNotification]);
}
