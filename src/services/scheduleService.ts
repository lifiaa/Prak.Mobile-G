import { supabase } from "../lib/supabase";
import type {
  CareSchedule,
  CareReminder,
  CareHistory,
  CreateScheduleInput,
  UpdateScheduleInput,
  ScheduleFilters,
} from "../types/schedule";
import {
  syncScheduleNotifications,
  cancelPetReminders,
} from "./notificationService";
import {
  generateRecurrenceDates,
  generateRecurrenceGroupId,
} from "../utils/recurrence";

const getCurrentUserId = async (): Promise<string> => {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error) {
    throw error;
  }

  if (!user) {
    throw new Error("Pengguna belum login.");
  }

  return user.id;
};

// Menjadwalkan notifikasi tanpa menggagalkan penyimpanan jadwal.
const syncNotificationsSafely = async (
  schedule: CareSchedule
) => {
  try {
    await syncScheduleNotifications(schedule);
  } catch (error) {
    console.warn("Gagal menjadwalkan notifikasi:", error);
  }
};

// Membatalkan notifikasi tanpa menggagalkan perubahan jadwal.
const cancelNotificationsSafely = async (
  scheduleId: string
) => {
  try {
    await cancelPetReminders(scheduleId);
  } catch (error) {
    console.warn("Gagal membatalkan notifikasi:", error);
  }
};

export const getSchedules = async (
  filters: ScheduleFilters = {}
): Promise<CareSchedule[]> => {
  let query = supabase
    .from("care_schedules")
    .select("*, care_reminders(*)")
    .order("schedule_date", { ascending: true })
    .order("schedule_time", { ascending: true });

  if (filters.pet_id) {
    query = query.eq("pet_id", filters.pet_id);
  }

  if (filters.status) {
    query = query.eq("status", filters.status);
  }

  if (filters.date_from) {
    query = query.gte("schedule_date", filters.date_from);
  }

  if (filters.date_to) {
    query = query.lte("schedule_date", filters.date_to);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as CareSchedule[];
};

export const getScheduleById = async (
  scheduleId: string
): Promise<CareSchedule> => {
  const { data, error } = await supabase
    .from("care_schedules")
    .select("*, care_reminders(*)")
    .eq("id", scheduleId)
    .single();

  if (error) {
    throw error;
  }

  return data as CareSchedule;
};

export const getUpcomingSchedules = async (
  limit = 5
): Promise<CareSchedule[]> => {
  const today = new Date();
  const localDate = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0"),
  ].join("-");

  const { data, error } = await supabase
    .from("care_schedules")
    .select("*, care_reminders(*)")
    .eq("status", "scheduled")
    .gte("schedule_date", localDate)
    .order("schedule_date", { ascending: true })
    .order("schedule_time", { ascending: true })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []) as CareSchedule[];
};

export const createSchedule = async (
  input: CreateScheduleInput
): Promise<CareSchedule> => {
  const userId = await getCurrentUserId();

  const {
    reminders = [],
    ...scheduleData
  } = input;

  const recurrenceFrequency = scheduleData.recurrence_frequency ?? "none";
  const recurrenceInterval = scheduleData.recurrence_interval ?? 1;
  const occurrenceDates = generateRecurrenceDates({
    startDate: scheduleData.schedule_date,
    frequency: recurrenceFrequency,
    interval: recurrenceInterval,
    endDate: scheduleData.recurrence_end_date ?? null,
  });

  const isRecurring = recurrenceFrequency !== "none";
  const recurrenceGroupId = isRecurring ? generateRecurrenceGroupId() : null;

  const scheduleRows = occurrenceDates.map((scheduleDate) => ({
    ...scheduleData,
    schedule_date: scheduleDate,
    recurrence_frequency: recurrenceFrequency,
    recurrence_interval: recurrenceInterval,
    recurrence_group_id: recurrenceGroupId,
    user_id: userId,
  }));

  const { data: createdRows, error } = await supabase
    .from("care_schedules")
    .insert(scheduleRows)
    .select("*");

  if (error) {
    throw error;
  }

  const insertedSchedules = (createdRows ?? []) as CareSchedule[];
  const createdIds = insertedSchedules
    .map((row) => row.id)
    .filter(Boolean);

  if (createdIds.length === 0) {
    throw new Error("Jadwal gagal disimpan ke database.");
  }

  let insertedReminders: CareReminder[] = [];

  if (reminders.length > 0) {
    const reminderData = createdIds.flatMap((scheduleId) =>
      reminders.map((reminder) => ({
        schedule_id: scheduleId,
        days_before: reminder.days_before,
        offset_minutes: reminder.offset_minutes ?? reminder.days_before * 1440,
        reminder_time: reminder.reminder_time ?? "09:00:00",
        is_enabled: reminder.is_enabled ?? true,
      }))
    );

    const { data: createdReminders, error: reminderError } = await supabase
      .from("care_reminders")
      .insert(reminderData)
      .select("*");

    if (reminderError) {
      // Cleanup terarah: hapus reminder lalu schedule yang baru dibuat milik user ini.
      const { error: cleanupReminderError } = await supabase
        .from("care_reminders")
        .delete()
        .in("schedule_id", createdIds);

      if (cleanupReminderError) {
        console.warn("Gagal membersihkan care_reminders:", cleanupReminderError.message);
      }

      const { error: cleanupScheduleError } = await supabase
        .from("care_schedules")
        .delete()
        .in("id", createdIds)
        .eq("user_id", userId);

      if (cleanupScheduleError) {
        console.warn("Gagal membersihkan care_schedules:", cleanupScheduleError.message);
      }

      throw reminderError;
    }

    insertedReminders = (createdReminders ?? []) as CareReminder[];
  }

  const { data: fullSchedules, error: fetchError } = await supabase
    .from("care_schedules")
    .select("*, care_reminders(*)")
    .in("id", createdIds)
    .order("schedule_date", { ascending: true });

  let createdSchedules: CareSchedule[];

  if (
    !fetchError &&
    fullSchedules &&
    fullSchedules.length === createdIds.length
  ) {
    createdSchedules = fullSchedules as CareSchedule[];
  } else {
    console.warn(
      "Jadwal sudah tersimpan tetapi reload tidak lengkap; menggunakan data hasil insert:",
      fetchError?.message ??
        `Jumlah row reload (${fullSchedules?.length ?? 0}) tidak sama dengan jumlah yang dibuat (${createdIds.length}).`
    );

    const remindersByScheduleId = new Map<string, CareReminder[]>();
    for (const reminder of insertedReminders) {
      const existing = remindersByScheduleId.get(reminder.schedule_id) ?? [];
      existing.push(reminder);
      remindersByScheduleId.set(reminder.schedule_id, existing);
    }

    createdSchedules = [...insertedSchedules]
      .sort((a, b) => a.schedule_date.localeCompare(b.schedule_date))
      .map((schedule) => ({
        ...schedule,
        care_reminders: remindersByScheduleId.get(schedule.id) ?? [],
      }));
  }

  for (const schedule of createdSchedules) {
    await syncNotificationsSafely(schedule);
  }

  return createdSchedules[0];
};

export const updateSchedule = async (
  scheduleId: string,
  input: UpdateScheduleInput
): Promise<CareSchedule> => {
  const { error } = await supabase
    .from("care_schedules")
    .update(input)
    .eq("id", scheduleId);

  if (error) {
    throw error;
  }

  const updatedSchedule = await getScheduleById(scheduleId);

  await syncNotificationsSafely(updatedSchedule);

  return updatedSchedule;
};

export const updateScheduleReminders = async (
  scheduleId: string,
  reminders: CreateScheduleInput["reminders"]
): Promise<void> => {
  const { error: deleteError } = await supabase
    .from("care_reminders")
    .delete()
    .eq("schedule_id", scheduleId);

  if (deleteError) {
    throw deleteError;
  }

  if (reminders && reminders.length > 0) {
    const reminderData = reminders.map((reminder) => ({
      schedule_id: scheduleId,
      days_before: reminder.days_before,
      offset_minutes: reminder.offset_minutes ?? reminder.days_before * 1440,
      reminder_time: reminder.reminder_time ?? "09:00:00",
      is_enabled: reminder.is_enabled ?? true,
    }));

    const { error: insertError } = await supabase
      .from("care_reminders")
      .insert(reminderData);

    if (insertError) {
      throw insertError;
    }
  }

  const updatedSchedule = await getScheduleById(scheduleId);

  await syncNotificationsSafely(updatedSchedule);
};

export const completeSchedule = async (
  scheduleId: string
): Promise<CareSchedule> => {
  const { data, error } = await supabase
    .from("care_schedules")
    .update({ status: "completed" })
    .eq("id", scheduleId)
    .eq("status", "scheduled")
    .select()
    .single();

  if (error) {
    throw error;
  }

  await cancelNotificationsSafely(scheduleId);

  return data as CareSchedule;
};


export const cancelSchedule = async (
  scheduleId: string
): Promise<void> => {
  const { error } = await supabase
    .from("care_schedules")
    .update({ status: "cancelled" })
    .eq("id", scheduleId)
    .eq("status", "scheduled");

  if (error) {
    throw error;
  }

  await cancelNotificationsSafely(scheduleId);
};

export const deleteSchedule = async (
  scheduleId: string
): Promise<void> => {
  const { error } = await supabase
    .from("care_schedules")
    .delete()
    .eq("id", scheduleId);

  if (error) {
    throw error;
  }

  await cancelNotificationsSafely(scheduleId);
};

const getHistoryEventTime = (item: CareHistory): number => {
  const raw =
    item.status === "cancelled"
      ? item.cancelled_at ?? item.created_at
      : item.completed_at ?? item.created_at;
  const ms = new Date(raw).getTime();
  return Number.isNaN(ms) ? 0 : ms;
};

export const getCareHistories = async (
  petId?: string
): Promise<CareHistory[]> => {
  let query = supabase
    .from("care_histories")
    .select("*")
    .order("created_at", { ascending: false });

  if (petId) {
    query = query.eq("pet_id", petId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return ((data ?? []) as CareHistory[]).sort(
    (a, b) => getHistoryEventTime(b) - getHistoryEventTime(a)
  );
};
