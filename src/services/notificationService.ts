import * as Notifications from "expo-notifications";
import { Platform } from "react-native";
import type { CareSchedule } from "../types/schedule";

const REMINDER_CHANNEL_ID = "petcare-reminders-v2";

// Menentukan tampilan notifikasi ketika aplikasi sedang terbuka.
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

// Menyiapkan channel Android. Tidak menetapkan sound custom.
// Android akan menggunakan suara default sistem.
const setupNotificationChannel = async () => {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync(
      REMINDER_CHANNEL_ID,
      {
        name: "Pengingat PetCare+",
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        enableVibrate: true,
        enableLights: true,
        lightColor: "#F2949C",
      }
    );
  }
};

export const requestNotificationPermission = async () => {
  await setupNotificationChannel();

  const { status: existingStatus } =
  // cek udh ada permisi blm
    await Notifications.getPermissionsAsync();

  let finalStatus = existingStatus;

  // kalo blm ngasih izin, nampilin modal izin
  if (existingStatus !== "granted") {
    const { status } =
      await Notifications.requestPermissionsAsync();

    finalStatus = status;
  }

  if (finalStatus !== "granted") {
    throw new Error("Izin notifikasi tidak diberikan");
  }
};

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
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds,
      ...(Platform.OS === "android"
        ? { channelId: REMINDER_CHANNEL_ID }
        : {}),
    },
  });
};

export const cancelPetReminders = async (scheduleId: string) => {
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

export const syncScheduleNotifications = async (
  schedule: CareSchedule
) => {
  await cancelPetReminders(schedule.id);

  // Jangan menjadwalkan notifikasi untuk jadwal yang sudah tidak aktif.
  if (schedule.status && schedule.status !== "scheduled") {
    return;
  }

  const activeReminders = (schedule.care_reminders ?? []).filter(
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
    const eventDate = new Date(
      year,
      month - 1,
      day,
      schedule.schedule_time
        ? Number(schedule.schedule_time.slice(0, 2))
        : 9,
      schedule.schedule_time
        ? Number(schedule.schedule_time.slice(3, 5))
        : 0,
      0
    );

    const offsetMinutes =
      typeof reminder.offset_minutes === "number"
        ? reminder.offset_minutes
        : reminder.days_before * 24 * 60;

    const reminderDate = new Date(
      eventDate.getTime() - offsetMinutes * 60 * 1000
    );

    if (reminderDate.getTime() <= Date.now()) {
      continue;
    }

    const reminderLabel =
      offsetMinutes === 0
        ? "Saat jadwal dimulai"
        : offsetMinutes < 60
          ? `${offsetMinutes} menit sebelum jadwal`
          : offsetMinutes < 1440
            ? `${offsetMinutes / 60} jam sebelum jadwal`
            : `${offsetMinutes / 1440} hari sebelum jadwal`;

    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat Jadwal PetCare+ 🐾",
        body: `${schedule.title} — ${reminderLabel}. Jangan lupa, ya!`,
        data: {
          scheduleId: schedule.id,
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        ...(Platform.OS === "android"
          ? { channelId: REMINDER_CHANNEL_ID }
          : {}),
      },
    });
  }
};
