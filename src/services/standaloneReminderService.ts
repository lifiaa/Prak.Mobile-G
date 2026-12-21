import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Notifications from "expo-notifications";
import { requestNotificationPermission } from "./notificationService";

const STORAGE_KEY = "@petcare/standalone-reminders";

export type ReminderRecurrence =
  | "once"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly";

export interface StandaloneReminder {
  id: string;
  petId: string;
  petName: string;
  title: string;
  category: string;
  date: string;
  time: string;
  recurrence: ReminderRecurrence;
  notificationIds: string[];
  createdAt: string;
}

const readAll = async (): Promise<StandaloneReminder[]> => {
  const raw = await AsyncStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as StandaloneReminder[]) : [];
};

export const getStandaloneReminders = readAll;

const addOccurrence = (date: Date, recurrence: ReminderRecurrence, index: number) => {
  const next = new Date(date);
  if (recurrence === "daily") next.setDate(next.getDate() + index);
  if (recurrence === "weekly") next.setDate(next.getDate() + index * 7);
  if (recurrence === "monthly") next.setMonth(next.getMonth() + index);
  if (recurrence === "yearly") next.setFullYear(next.getFullYear() + index);
  return next;
};

export const createStandaloneReminder = async (
  input: Omit<StandaloneReminder, "id" | "notificationIds" | "createdAt">
) => {
  await requestNotificationPermission();

  const [year, month, day] = input.date.split("-").map(Number);
  const [hour, minute] = input.time.split(":").map(Number);
  const baseDate = new Date(year, month - 1, day, hour, minute, 0);
  if (Number.isNaN(baseDate.getTime()) || baseDate.getTime() <= Date.now()) {
    throw new Error("Tanggal dan waktu pengingat harus di masa depan.");
  }

  const id = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
  const notificationIds: string[] = [];
  const count = input.recurrence === "once" ? 1 : 12;

  for (let index = 0; index < count; index += 1) {
    const occurrence = addOccurrence(baseDate, input.recurrence, index);
    if (occurrence.getTime() <= Date.now()) continue;

    const notificationId = await Notifications.scheduleNotificationAsync({
      content: {
        title: `Pengingat PetCare+ 🐾`,
        body: `${input.title} — ${input.petName}`,
        sound: "default",
        data: { standaloneReminderId: id },
      },
      trigger: {
        type: Notifications.SchedulableTriggerInputTypes.DATE,
        date: occurrence,
        channelId: "petcare-reminders-v2",
      },
    });
    notificationIds.push(notificationId);
  }

  const reminder: StandaloneReminder = {
    ...input,
    id,
    notificationIds,
    createdAt: new Date().toISOString(),
  };

  const current = await readAll();
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify([reminder, ...current]));
  return reminder;
};

export const deleteStandaloneReminder = async (id: string) => {
  const current = await readAll();
  const target = current.find((item) => item.id === id);
  if (target) {
    await Promise.all(
      target.notificationIds.map((notificationId) =>
        Notifications.cancelScheduledNotificationAsync(notificationId).catch(() => undefined)
      )
    );
  }
  await AsyncStorage.setItem(
    STORAGE_KEY,
    JSON.stringify(current.filter((item) => item.id !== id))
  );
};
