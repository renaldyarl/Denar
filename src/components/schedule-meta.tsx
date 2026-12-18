import { ThemedText } from '@/components/themed-text';
import { copy } from '@/copy/id';
import { daysBetween, type CalendarDate } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import type { SampleSchedule } from '@/mocks/sample-data';

type ScheduleMetaProps = {
  schedule: SampleSchedule;
  today: CalendarDate;
  /** Lead with the amount instead of the schedule type (when the row's trailing slot is a button). */
  showAmount?: boolean;
};

/**
 * Inline subtitle for a schedule row: "Langganan · H-2", "Rp55.000 · H-2".
 * Debts lead with a red "Utang". Render inside a ThemedText.
 */
export function ScheduleMeta({ schedule, today, showAmount = false }: ScheduleMetaProps) {
  const due = copy.schedule.daysUntil(daysBetween(today, schedule.dueDate));
  if (showAmount) return `${formatMoney(schedule.amount)} · ${due}`;
  const label = copy.schedule.types[schedule.type];
  if (schedule.type !== 'debt') return `${label} · ${due}`;
  return (
    <>
      <ThemedText type="small" weight="bold" tone="alert">
        {label}
      </ThemedText>
      {` · ${due}`}
    </>
  );
}
