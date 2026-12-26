export type ScheduleStatus = "scheduled" | "completed" | "cancelled";

export type CareHistoryStatus = "completed" | "cancelled";

export type RecurrenceFrequency =
  | "none"
  | "daily"
  | "weekly"
  | "monthly"
  | "yearly";

export interface CareReminder {
  id: string;
  schedule_id: string;
  days_before: number;
  offset_minutes?: number;
  reminder_time: string;
  is_enabled: boolean;
  created_at: string;
}

export interface CareSchedule {
  id: string;
  user_id: string;
  pet_id: string;
  title: string;
  category: string;
  schedule_date: string;
  schedule_time: string | null;
  location: string | null;
  notes: string | null;
  status: ScheduleStatus;
  recurrence_frequency: RecurrenceFrequency;
  recurrence_interval: number;
  recurrence_end_date: string | null;
  recurrence_group_id: string | null;
  created_at: string;
  updated_at: string;
  care_reminders?: CareReminder[];
}

export interface CareHistory {
  id: string;
  schedule_id: string | null;
  user_id: string;
  pet_id: string;
  title: string;
  category: string;
  schedule_date: string;
  schedule_time: string | null;
  location: string | null;
  notes: string | null;
  status: CareHistoryStatus;
  completed_at: string | null;
  cancelled_at: string | null;
  created_at: string;
}

export interface CreateReminderInput {
  days_before: number;
  offset_minutes?: number;
  reminder_time?: string;
  is_enabled?: boolean;
}

export interface CreateScheduleInput {
  pet_id: string;
  title: string;
  category: string;
  schedule_date: string;
  schedule_time?: string | null;
  location?: string | null;
  notes?: string | null;
  recurrence_frequency?: RecurrenceFrequency;
  recurrence_interval?: number;
  recurrence_end_date?: string | null;
  reminders?: CreateReminderInput[];
}

export type UpdateScheduleInput = Partial<
  Omit<
    CreateScheduleInput,
    "reminders"
  >
>;

export interface ScheduleFilters {
  pet_id?: string;
  status?: ScheduleStatus;
  date_from?: string;
  date_to?: string;
}
