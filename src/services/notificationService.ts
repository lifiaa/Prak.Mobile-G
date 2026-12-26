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

  const [year, month, day] = schedule.schedule_date
    .split("-")
    .map(Number);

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

  const now = Date.now();
  const shouldScheduleEvent = eventDate.getTime() > now;

  // Abaikan offset 0 pada pre-reminder agar tidak duplikat dengan event-time notification.
  const activeReminders = (schedule.care_reminders ?? []).filter(
    (reminder) => reminder.is_enabled
  );

  const futurePreReminders = activeReminders
    .map((reminder) => {
      const offsetMinutes =
        typeof reminder.offset_minutes === "number"
          ? reminder.offset_minutes
          : reminder.days_before * 24 * 60;

      const reminderDate = new Date(
        eventDate.getTime() - offsetMinutes * 60 * 1000
      );

      return { offsetMinutes, reminderDate };
    })
    .filter(
      ({ offsetMinutes, reminderDate }) =>
        offsetMinutes > 0 && reminderDate.getTime() > now
    );

  if (!shouldScheduleEvent && futurePreReminders.length === 0) {
    return;
  }

  await requestNotificationPermission();

  const channelTrigger =
    Platform.OS === "android" ? { channelId: REMINDER_CHANNEL_ID } : {};

  // 1. Notifikasi event-time (independen dari pilihan pre-reminder).
  if (shouldScheduleEvent) {
    await Notifications.scheduleNotificationAsync({
      content: {
        title: "Pengingat Jadwal PetCare+ 🐾",
        body: `${schedule.title} — Saat jadwal dimulai. Jangan lupa, ya!`,
        data: {
          scheduleId: schedule.id,
          kind: "event",
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: eventDate,
        ...channelTrigger,
      },
    });
  }

  // 2. Pre-reminder sesuai offset aktif yang dipilih pengguna.
  for (const { offsetMinutes, reminderDate } of futurePreReminders) {
    const reminderLabel =
      offsetMinutes < 60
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
          kind: "pre-reminder",
        },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: reminderDate,
        ...channelTrigger,
      },
    });
  }
};
