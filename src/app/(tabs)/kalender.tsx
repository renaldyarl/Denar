import { StyleSheet, View } from 'react-native';

import { Button, IconButton } from '@/components/button';
import { ListRow, RowLeading } from '@/components/list-row';
import { MonthGrid, type DayMark } from '@/components/month-grid';
import { ScheduleMeta } from '@/components/schedule-meta';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import { dayOfMonth, daysBetween, formatMonthShort, formatMonthYear } from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import {
  sampleMonthSummary,
  sampleSettledDates,
  sampleToday,
  sampleUpcomingSchedules,
  type ScheduleType,
} from '@/mocks/sample-data';
import { radius } from '@/theme';

/** Rows due within this many days get their "mark paid" action inline. Matches the H-3 reminder. */
const ACTION_WINDOW_DAYS = 3;

const markFor: Record<ScheduleType, DayMark> = {
  subscription: 'bill',
  bill: 'bill',
  installment: 'bill',
  debt: 'debt',
  income: 'income',
};

export default function KalenderScreen() {
  const monthYear = formatMonthYear(sampleToday);
  const marks: Partial<Record<number, DayMark>> = {};
  for (const date of sampleSettledDates) marks[dayOfMonth(date)] = 'settled';
  for (const schedule of sampleUpcomingSchedules) {
    marks[dayOfMonth(schedule.dueDate)] = markFor[schedule.type];
  }

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <View>
          <ThemedText type="title" accessibilityRole="header">
            {copy.kalender.title}
          </ThemedText>
          <ThemedText type="label" weight="regular" tone="secondary" style={styles.subtitle}>
            {monthYear}
          </ThemedText>
        </View>
        <View style={styles.monthNav}>
          <IconButton icon="chevronLeft" accessibilityLabel={copy.kalender.prevMonth} />
          <IconButton icon="chevronRight" accessibilityLabel={copy.kalender.nextMonth} />
        </View>
      </View>

      <View style={styles.summary}>
        <SummaryTile label={copy.kalender.scheduledOut} value={formatMoney(sampleMonthSummary.scheduledOut)} />
        <SummaryTile
          label={copy.kalender.fixedIn}
          value={formatMoney(sampleMonthSummary.fixedIn, 'IDR', { sign: 'always' })}
        />
      </View>

      <ThemedView
        surface="glass"
        accessibilityLabel={copy.kalender.gridLabel(monthYear)}
        style={styles.calendar}>
        <MonthGrid month={sampleToday} today={dayOfMonth(sampleToday)} marks={marks} />
      </ThemedView>

      <View style={styles.section}>
        <ThemedText type="heading" accessibilityRole="header">
          {copy.kalender.upcoming}
        </ThemedText>
        {sampleUpcomingSchedules.map((schedule) => {
          const actionable = daysBetween(sampleToday, schedule.dueDate) <= ACTION_WINDOW_DAYS;
          const income = schedule.type === 'income';
          return (
            <ThemedView key={schedule.id} surface="glass" style={styles.row}>
              <ListRow
                leading={
                  <RowLeading style={styles.dateBadge}>
                    <ThemedText
                      type="label"
                      weight="extrabold"
                      tone={schedule.type === 'debt' ? 'alert' : 'primary'}>
                      {dayOfMonth(schedule.dueDate)}
                    </ThemedText>
                    <ThemedText type="small" weight="bold" tone="secondary" style={styles.dateMonth}>
                      {formatMonthShort(schedule.dueDate).toUpperCase()}
                    </ThemedText>
                  </RowLeading>
                }
                title={schedule.name}
                subtitle={
                  <ScheduleMeta schedule={schedule} today={sampleToday} showAmount={actionable} />
                }
                trailing={
                  actionable ? (
                    <Button
                      label={income ? copy.schedule.markReceived : copy.schedule.markPaid}
                      size="sm"
                    />
                  ) : (
                    <ThemedText type="body">
                      {formatMoney(schedule.amount, 'IDR', { sign: income ? 'always' : 'auto' })}
                    </ThemedText>
                  )
                }
              />
            </ThemedView>
          );
        })}
      </View>
    </Screen>
  );
}

function SummaryTile({ label, value }: { label: string; value: string }) {
  return (
    <ThemedView surface="glass" style={styles.tile}>
      <ThemedText type="small" weight="semibold" tone="secondary">
        {label}
      </ThemedText>
      <ThemedText type="heading" weight="extrabold" style={styles.tileValue}>
        {value}
      </ThemedText>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  subtitle: {
    marginTop: 2,
  },
  monthNav: {
    flexDirection: 'row',
    gap: 8,
  },
  summary: {
    flexDirection: 'row',
    gap: 12,
  },
  tile: {
    flex: 1,
    borderRadius: radius.tile,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  tileValue: {
    fontSize: 18,
    letterSpacing: -0.4,
    marginTop: 4,
  },
  calendar: {
    borderRadius: radius.card,
    paddingVertical: 14,
    paddingHorizontal: 12,
  },
  section: {
    gap: 8,
  },
  row: {
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  dateBadge: {
    gap: 1,
  },
  dateMonth: {
    fontSize: 9,
    lineHeight: 10,
  },
});
