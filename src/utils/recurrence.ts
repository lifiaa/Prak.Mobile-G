import type { RecurrenceFrequency } from "../types/schedule";

export const DEFAULT_RECURRENCE_OCCURRENCES: Record<
  Exclude<RecurrenceFrequency, "none">,
  number
> = {
  daily: 7,
  weekly: 8,
  monthly: 6,
  yearly: 3,
};

export interface GenerateRecurrenceDatesParams {
  startDate: string;
  frequency?: RecurrenceFrequency;
  interval?: number;
  endDate?: string | null;
  maxOccurrences?: number;
}

const DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseDateParts(
  dateString: string,
): { year: number; month: number; day: number } {
  const match = DATE_PATTERN.exec(dateString);
  if (!match) {
    throw new Error("Format tanggal jadwal tidak valid. Gunakan YYYY-MM-DD.");
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const parsed = new Date(year, month - 1, day);

  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    throw new Error("Tanggal jadwal tidak valid.");
  }

  return { year, month, day };
}

function formatDateParts(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getDaysInMonth(year: number, zeroBasedMonth: number): number {
  return new Date(year, zeroBasedMonth + 1, 0).getDate();
}

function buildOccurrenceDate(
  base: { year: number; month: number; day: number },
  frequency: Exclude<RecurrenceFrequency, "none">,
  interval: number,
  step: number,
): Date {
  const offset = step * interval;

  if (frequency === "daily") {
    return new Date(base.year, base.month - 1, base.day + offset);
  }

  if (frequency === "weekly") {
    return new Date(base.year, base.month - 1, base.day + offset * 7);
  }

  if (frequency === "monthly") {
    const totalMonths = base.month - 1 + offset;
    const targetYear = base.year + Math.floor(totalMonths / 12);
    const targetMonth = ((totalMonths % 12) + 12) % 12;
    const targetDay = Math.min(base.day, getDaysInMonth(targetYear, targetMonth));
    return new Date(targetYear, targetMonth, targetDay);
  }

  // yearly: selalu dihitung dari base year/month/day agar 29 Feb kembali pada tahun kabisat.
  const targetYear = base.year + offset;
  const targetMonth = base.month - 1;
  const targetDay = Math.min(base.day, getDaysInMonth(targetYear, targetMonth));
  return new Date(targetYear, targetMonth, targetDay);
}

export function getRecurrenceOccurrenceCount(
  frequency: RecurrenceFrequency,
): number {
  if (frequency === "none") return 1;
  return DEFAULT_RECURRENCE_OCCURRENCES[frequency];
}

export function generateRecurrenceDates({
  startDate,
  frequency = "none",
  interval = 1,
  endDate = null,
  maxOccurrences,
}: GenerateRecurrenceDatesParams): string[] {
  const base = parseDateParts(startDate);
  const formattedStart = formatDateParts(
    new Date(base.year, base.month - 1, base.day),
  );

  if (frequency === "none") {
    return [formattedStart];
  }

  const safeInterval =
    typeof interval === "number" && Number.isFinite(interval) && interval >= 1
      ? Math.floor(interval)
      : 1;

  const limit =
    typeof maxOccurrences === "number" &&
    Number.isFinite(maxOccurrences) &&
    maxOccurrences >= 1
      ? Math.floor(maxOccurrences)
      : DEFAULT_RECURRENCE_OCCURRENCES[frequency];

  if (endDate !== null) {
    parseDateParts(endDate);
  }

  const seen = new Set<string>();
  const dates: string[] = [];

  for (let step = 0; step < limit; step += 1) {
    const occurrenceDate = buildOccurrenceDate(
      base,
      frequency,
      safeInterval,
      step,
    );
    const formatted = formatDateParts(occurrenceDate);

    if (endDate !== null && formatted > endDate) {
      break;
    }

    if (!seen.has(formatted)) {
      seen.add(formatted);
      dates.push(formatted);
    }
  }

  return dates;
}

export function generateRecurrenceGroupId(): string {
  const cryptoApi = (
    globalThis as {
      crypto?: {
        randomUUID?: () => string;
        getRandomValues?: (buffer: Uint8Array) => Uint8Array;
      };
    }
  ).crypto;

  if (typeof cryptoApi?.randomUUID === "function") {
    return cryptoApi.randomUUID();
  }

  const bytes = new Uint8Array(16);
  if (typeof cryptoApi?.getRandomValues === "function") {
    cryptoApi.getRandomValues(bytes);
  } else {
    for (let i = 0; i < bytes.length; i += 1) {
      bytes[i] = Math.floor(Math.random() * 256);
    }
  }

  // Set RFC 4122 version (4) dan variant (10xx).
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;

  const hex = Array.from(bytes, (byte) =>
    byte.toString(16).padStart(2, "0"),
  ).join("");

  return [
    hex.slice(0, 8),
    hex.slice(8, 12),
    hex.slice(12, 16),
    hex.slice(16, 20),
    hex.slice(20, 32),
  ].join("-");
}
