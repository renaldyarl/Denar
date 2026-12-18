import { StyleSheet, View, type ViewStyle } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { copy } from '@/copy/id';
import { monthGrid, weekdayLabels, type CalendarDate } from '@/lib/dates';
import { colors, radius } from '@/theme';

export type DayMark = 'bill' | 'debt' | 'income' | 'settled';

type MonthGridProps = {
  /** Any day in the month to show. */
  month: CalendarDate;
  /** Day of the month to highlight as today, if it is in this month. */
  today?: number;
  marks: Partial<Record<number, DayMark>>;
};

const markStyle: Record<DayMark, ViewStyle> = {
  bill: { backgroundColor: colors.ink },
  debt: { backgroundColor: colors.alertDot },
  income: { borderWidth: 1.5, borderColor: colors.ink },
  settled: { backgroundColor: colors.settled },
};

const legendOrder: DayMark[] = ['bill', 'debt', 'income', 'settled'];

export function MonthGrid({ month, today, marks }: MonthGridProps) {
  const weekdays = weekdayLabels();
  const cells = monthGrid(month);

  return (
    <View>
      <View style={styles.week}>
        {weekdays.map((label) => (
          <ThemedText key={label} type="small" weight="semibold" tone="secondary" style={styles.weekday}>
            {label}
          </ThemedText>
        ))}
      </View>
      <View style={styles.days}>
        {cells.map((day, index) => {
          if (day === null) return <View key={`pad-${index}`} style={styles.cell} />;
          const mark = marks[day];
          const isToday = day === today;
          const isPast = today !== undefined && day < today;
          return (
            <View
              key={day}
              style={styles.cell}
              accessible
              accessibilityLabel={mark ? `${day}, ${copy.kalender.legend[mark]}` : String(day)}
              accessibilityState={{ selected: isToday }}>
              <View style={[styles.dayPill, isToday && styles.todayPill]}>
                <ThemedText
                  type="label"
                  weight={isToday ? 'bold' : isPast ? 'medium' : 'semibold'}
                  tone={isToday ? 'inverse' : isPast ? 'secondary' : 'primary'}>
                  {day}
                </ThemedText>
              </View>
              <View style={[styles.dot, mark && markStyle[mark]]} />
            </View>
          );
        })}
      </View>
      <View style={styles.legend}>
        {legendOrder.map((mark) => (
          <View key={mark} style={styles.legendItem}>
            <View style={[styles.legendDot, markStyle[mark]]} />
            <ThemedText type="small" tone="secondary">
              {copy.kalender.legend[mark]}
            </ThemedText>
          </View>
        ))}
      </View>
    </View>
  );
}

const CELL_WIDTH = `${100 / 7}%` as const;

const styles = StyleSheet.create({
  week: {
    flexDirection: 'row',
    height: 24,
    alignItems: 'center',
  },
  weekday: {
    width: CELL_WIDTH,
    textAlign: 'center',
  },
  days: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 2,
  },
  cell: {
    width: CELL_WIDTH,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  dayPill: {
    width: 32,
    height: 28,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
  todayPill: {
    backgroundColor: colors.ink,
  },
  dot: {
    width: 6,
    height: 6,
    borderRadius: 3,
  },
  legend: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    columnGap: 14,
    rowGap: 6,
    marginTop: 10,
    paddingHorizontal: 6,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
});
