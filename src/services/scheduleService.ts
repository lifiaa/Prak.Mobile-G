import { supabase } from "../lib/supabase";
import type {
  CareSchedule,
  CareHistory,
  CreateScheduleInput,
  UpdateScheduleInput,
  ScheduleFilters,
} from "../types/schedule";
import {
  syncScheduleNotifications,
  cancelPetReminders,
} from "./notificationService";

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

  const { data, error } = await supabase
    .from("care_schedules")
    .insert({
      ...scheduleData,
      user_id: userId,
    })
    .select()
    .single();

  if (error) {
    throw error;
  }

  if (reminders.length > 0) {
    const reminderData = reminders.map((reminder) => ({
      schedule_id: data.id,
      days_before: reminder.days_before,
      offset_minutes: reminder.offset_minutes ?? reminder.days_before * 1440,
      reminder_time: reminder.reminder_time ?? "09:00:00",
      is_enabled: reminder.is_enabled ?? true,
    }));

    const { error: reminderError } = await supabase
      .from("care_reminders")
      .insert(reminderData);

    if (reminderError) {
      await supabase
        .from("care_schedules")
        .delete()
        .eq("id", data.id);

      throw reminderError;
    }
  }

  const newSchedule = await getScheduleById(data.id);

  await syncNotificationsSafely(newSchedule);

  return newSchedule;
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

export const getCareHistories = async (
  petId?: string
): Promise<CareHistory[]> => {
  let query = supabase
    .from("care_histories")
    .select("*")
    .order("completed_at", { ascending: false });

  if (petId) {
    query = query.eq("pet_id", petId);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as CareHistory[];
};
