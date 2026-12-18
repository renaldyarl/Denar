/**
 * Date display helpers.
 * - Calendar dates (due dates, "today") are plain `YYYY-MM-DD` strings in WIB.
 * - Instants (occurred_at, posted_at) are ISO 8601 UTC strings, shown in Asia/Jakarta.
 */

export const APP_TIME_ZONE = 'Asia/Jakarta';

/** `YYYY-MM-DD`, a day in WIB with no time attached. */
export type CalendarDate = string;

const MS_PER_DAY = 86_400_000;

function toUtcMidnight(date: CalendarDate): Date {
  const [year, month, day] = date.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, day));
}

const weekdayDayMonth = new Intl.DateTimeFormat('id-ID', {
  weekday: 'long',
  day: 'numeric',
  month: 'long',
  timeZone: 'UTC',
});
const dayMonthShort = new Intl.DateTimeFormat('id-ID', {
  day: 'numeric',
  month: 'short',
  timeZone: 'UTC',
});
const monthShort = new Intl.DateTimeFormat('id-ID', { month: 'short', timeZone: 'UTC' });
const monthYear = new Intl.DateTimeFormat('id-ID', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});
const monthLong = new Intl.DateTimeFormat('id-ID', { month: 'long', timeZone: 'UTC' });
const weekdayShort = new Intl.DateTimeFormat('id-ID', { weekday: 'short', timeZone: 'UTC' });
const timeOfDay = new Intl.DateTimeFormat('id-ID', {
  hour: '2-digit',
  minute: '2-digit',
  hour12: false,
  timeZone: APP_TIME_ZONE,
});

/** "Jumat, 18 Desember" */
export function formatWeekdayDayMonth(date: CalendarDate): string {
  return weekdayDayMonth.format(toUtcMidnight(date));
}

/** "20 Des" */
export function formatDayMonthShort(date: CalendarDate): string {
  return dayMonthShort.format(toUtcMidnight(date));
}

/** "Des" */
export function formatMonthShort(date: CalendarDate): string {
  return monthShort.format(toUtcMidnight(date));
}

/** "Desember 2026" */
export function formatMonthYear(date: CalendarDate): string {
  return monthYear.format(toUtcMidnight(date));
}

/** "Desember" */
export function formatMonth(date: CalendarDate): string {
  return monthLong.format(toUtcMidnight(date));
}

/** "12:41" in WIB, from an ISO 8601 UTC instant. */
export function formatTime(instant: string): string {
  return timeOfDay.format(new Date(instant)).replace('.', ':');
}

export function dayOfMonth(date: CalendarDate): number {
  return Number(date.slice(8, 10));
}

/** Whole days from `from` to `to`; positive when `to` is later. */
export function daysBetween(from: CalendarDate, to: CalendarDate): number {
  return Math.round((toUtcMidnight(to).getTime() - toUtcMidnight(from).getTime()) / MS_PER_DAY);
}

/** Days left in the month, including `date` itself. */
export function daysLeftInMonth(date: CalendarDate): number {
  const start = toUtcMidnight(date);
  const lastDay = new Date(Date.UTC(start.getUTCFullYear(), start.getUTCMonth() + 1, 0));
  return lastDay.getUTCDate() - start.getUTCDate() + 1;
}

/** Short weekday labels starting Monday: "Sen" … "Min". */
export function weekdayLabels(): string[] {
  // 2024-01-01 was a Monday.
  return Array.from({ length: 7 }, (_, i) =>
    weekdayShort.format(new Date(Date.UTC(2024, 0, 1 + i))),
  );
}

/**
 * The month containing `date` as a Monday-first grid padded to whole weeks.
 * Each cell is a day of the month, or null for padding.
 */
export function monthGrid(date: CalendarDate): (number | null)[] {
  const start = toUtcMidnight(date);
  const year = start.getUTCFullYear();
  const month = start.getUTCMonth();
  const daysInMonth = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const leading = (new Date(Date.UTC(year, month, 1)).getUTCDay() + 6) % 7;
  const cells: (number | null)[] = Array.from({ length: leading }, () => null);
  for (let day = 1; day <= daysInMonth; day++) cells.push(day);
  while (cells.length % 7 !== 0) cells.push(null);
  return cells;
}
