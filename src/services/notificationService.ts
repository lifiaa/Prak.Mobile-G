
import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { CareSchedule } from "../types/schedule";

const REMINDER_CHANNEL_ID = "petcare-reminders-v2";

// Mengatur tampilan notifikasi saat aplikasi sedang terbuka.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Menyiapkan channel Android agar notifikasi memiliki suara dan getaran.
const setupNotificationChannel = async () => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(
      REMINDER_CHANNEL_ID,
      {
        name: "Pengingat PetCare+",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        enableVibrate: true,
        sound: "default",
        enableLights: true,
        lightColor: "#F2949C",
      }
    );
  }
};

// Meminta izin notifikasi dari pengguna.
export const requestNotificationPermission = async () => {
  const { status: existingStatus } =
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  if (existingStatus !== "granted") {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error("Izin notifikasi tidak diberikan");
  }
};

// Notifikasi tes setelah beberapa detik.
export const schedulePetReminder = async (
  title: string,
  body: string,
  seconds: number
) => {
  await requestNotificationPermission();

  return Notifications.scheduleNotificationAsync({
    content: {
      title,
      body,
      sound: "default",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
    },
  });
};

// Membatalkan semua notifikasi yang terkait dengan satu jadwal.
export const cancelPetReminders = async (
  scheduleId: string
) => {
  const scheduledNotifications =
    await Notifications.getAllScheduledNotificationsAsync();

  const relatedNotifications = scheduledNotifications.filter(
    (notification) =>
      notification.content.data?.scheduleId === scheduleId
  );

  await Promise.all(
    relatedNotifications.map((notification) =>
      Notifications.cancelScheduledNotificationAsync(
        notification.identifier
      )
    )
  );
};

// Menjadwalkan notifikasi berdasarkan tanggal dan jam pengingat.
export const syncScheduleNotifications = async (
  schedule: CareSchedule
) => {
  // Hapus pengingat lama agar tidak terjadi notifikasi ganda.
  await cancelPetReminders(schedule.id);

  const reminders = schedule.care_reminders ?? [];

  const activeReminders = reminders.filter(
    (reminder) => reminder.is_enabled
  );

  if (activeReminders.length === 0) {
    return;
  }

  await requestNotificationPermission();

  const [year, month, day] = schedule.schedule_date
    .split("-")
    .map(Number);

  for (const reminder of activeReminders) {
    const [hours, minutes, seconds] = reminder.reminder_time
      .split(":")
      .map(Number);

    // Menghitung tanggal pengingat: H-7, H-2, H-1, atau Hari-H.
    const reminderDate = new Date(
      year,
      month - 1,
      day - reminder.days_before,
      hours,
      minutes,
      seconds || 0
    );

    // Lewati pengingat yang waktunya sudah lewat.
    if (reminderDate.getTime() <= Date.now()) {
      continue;
    }

    const reminderLabel =
      reminder.days_before === 0
        ? "Hari ini"
        : `${reminder.days_before} hari lagi`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat Jadwal PetCare+ 🐾",
        body: `${schedule.title} — ${reminderLabel}. Jangan lupa, ya!`,
        sound: "default",
        data: {
          scheduleId: schedule.id,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
      },
    });
  }
};
