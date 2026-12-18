import { Link } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';

import { AllowanceChart } from '@/components/allowance-chart';
import { Badge } from '@/components/badge';
import { Button, IconButton } from '@/components/button';
import { Icon, type IconName } from '@/components/icon';
import { ListRow, RowLeading } from '@/components/list-row';
import { ScheduleMeta } from '@/components/schedule-meta';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import {
  daysLeftInMonth,
  formatDayMonthShort,
  formatMonth,
  formatWeekdayDayMonth,
} from '@/lib/dates';
import { formatMoney } from '@/lib/money';
import {
  sampleAllowance,
  sampleDailyAllowance,
  sampleDailySpending,
  sampleOwnerName,
  sampleToday,
  sampleUpcomingSchedules,
  type ScheduleType,
} from '@/mocks/sample-data';
import { colors, radius, shadows, surfaces } from '@/theme';

const scheduleIcon: Record<ScheduleType, IconName> = {
  subscription: 'repeat',
  bill: 'repeat',
  installment: 'repeat',
  debt: 'arrowUpRight',
  income: 'arrowDownLeft',
};

export default function BerandaScreen() {
  const { today: allowance, spentToday, remainingThisMonth } = sampleAllowance;
  const left = allowance - spentToday;
  const usedPercent = allowance > 0 ? Math.round((spentToday / allowance) * 100) : 0;
  const month = formatMonth(sampleToday);

  return (
    <Screen withTabBar>
      <View style={styles.spaceBetween}>
        <View style={styles.greeting}>
          <View style={styles.avatar}>
            <ThemedText type="heading" weight="extrabold" tone="heading">
              {sampleOwnerName.charAt(0)}
            </ThemedText>
          </View>
          <View>
            <ThemedText type="heading">{copy.beranda.greeting(sampleOwnerName)}</ThemedText>
            <ThemedText type="caption" tone="secondary">
              {formatWeekdayDayMonth(sampleToday)}
            </ThemedText>
          </View>
        </View>
        <IconButton icon="bell" accessibilityLabel={copy.beranda.notifications} />
      </View>

      <ThemedView surface="glass" style={styles.allowanceCard}>
        <View style={styles.spaceBetween}>
          <ThemedText type="body" weight="semibold" tone="heading" accessibilityRole="header">
            {copy.beranda.allowanceTitle}
          </ThemedText>
          <Badge
            label={
              left >= 0
                ? copy.beranda.remainingToday(formatMoney(left))
                : copy.beranda.overToday(formatMoney(-left))
            }
          />
        </View>
        <ThemedText type="hero" style={styles.hero}>
          {formatMoney(allowance)}
        </ThemedText>
        <View style={styles.track}>
          <View style={[styles.trackFill, { width: `${Math.min(usedPercent, 100)}%` }]} />
        </View>
        <View style={[styles.spaceBetween, styles.trackMeta]}>
          <ThemedText type="caption" tone="secondary">
            {copy.beranda.spent(formatMoney(spentToday))}
          </ThemedText>
          <ThemedText type="caption" tone="secondary">
            {usedPercent}%
          </ThemedText>
        </View>
        <View style={styles.actions}>
          <Link href="/catat" asChild>
            <Button label={copy.beranda.record} icon="plus" size="lg" style={styles.flex} />
          </Link>
          <Link href={{ pathname: '/catat', params: { kind: 'transfer' } }} asChild>
            <Button
              label={copy.beranda.transfer}
              icon="transfer"
              variant="glass"
              size="lg"
              style={styles.flex}
            />
          </Link>
          <Link href="/kalender" asChild>
            <IconButton icon="calendar" size={46} accessibilityLabel={copy.beranda.schedule} />
          </Link>
        </View>
      </ThemedView>

      <ThemedView surface="glass" style={styles.monthCard}>
        <View style={[styles.spaceBetween, styles.alignTop]}>
          <View>
            <ThemedText type="body" accessibilityRole="header">
              {month}
            </ThemedText>
            <ThemedText type="caption" tone="secondary" style={styles.subtitle}>
              {copy.beranda.monthRemaining(
                formatMoney(remainingThisMonth),
                daysLeftInMonth(sampleToday),
              )}
            </ThemedText>
          </View>
          <Badge label={copy.beranda.daily} variant="soft" />
        </View>
        <View style={styles.chart}>
          <AllowanceChart
            spending={sampleDailySpending}
            allowance={sampleDailyAllowance}
            accessibilityLabel={copy.beranda.chartLabel(month)}
          />
        </View>
        <View style={styles.legend}>
          <View style={styles.legendItem}>
            <View style={styles.legendLine} />
            <ThemedText type="small" tone="secondary">
              {copy.beranda.legendSpending}
            </ThemedText>
          </View>
          <View style={styles.legendItem}>
            <Svg width={14} height={2}>
              <Line x1={0} y1={1} x2={14} y2={1} stroke={colors.muted} strokeWidth={2} strokeDasharray="4 3" />
            </Svg>
            <ThemedText type="small" tone="secondary">
              {copy.beranda.legendAllowance}
            </ThemedText>
          </View>
        </View>
      </ThemedView>

      <View style={styles.section}>
        <View style={styles.spaceBetween}>
          <ThemedText type="heading" accessibilityRole="header">
            {copy.beranda.dueTitle}
          </ThemedText>
          <Link href="/kalender" asChild>
            <Pressable
              accessibilityRole="link"
              hitSlop={8}
              style={({ pressed }) => [styles.seeAll, pressed && styles.seeAllPressed]}>
              <ThemedText type="caption" weight="semibold" tone="secondary">
                {copy.beranda.seeAll}
              </ThemedText>
            </Pressable>
          </Link>
        </View>
        {sampleUpcomingSchedules.map((schedule) => (
          <ThemedView key={schedule.id} surface="glass" style={styles.row}>
            <ListRow
              leading={
                <RowLeading>
                  <Icon name={scheduleIcon[schedule.type]} size={18} />
                </RowLeading>
              }
              title={schedule.name}
              subtitle={<ScheduleMeta schedule={schedule} today={sampleToday} />}
              trailing={
                <View style={styles.rowEnd}>
                  <ThemedText type="body">
                    {formatMoney(schedule.amount, 'IDR', {
                      sign: schedule.type === 'income' ? 'always' : 'auto',
                    })}
                  </ThemedText>
                  <ThemedText type="small" tone="secondary" style={styles.subtitle}>
                    {formatDayMonthShort(schedule.dueDate)}
                  </ThemedText>
                </View>
              }
            />
          </ThemedView>
        ))}
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  spaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  alignTop: {
    alignItems: 'flex-start',
  },
  greeting: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  avatar: {
    ...surfaces.chrome,
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    boxShadow: shadows.avatar,
  },
  allowanceCard: {
    borderRadius: radius.card,
    padding: 20,
  },
  hero: {
    marginTop: 12,
  },
  track: {
    height: 8,
    marginTop: 16,
    borderRadius: radius.pill,
    backgroundColor: colors.track,
    overflow: 'hidden',
  },
  trackFill: {
    height: '100%',
    borderRadius: radius.pill,
    backgroundColor: colors.ink,
  },
  trackMeta: {
    marginTop: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 16,
  },
  monthCard: {
    borderRadius: radius.card,
    paddingTop: 18,
    paddingHorizontal: 18,
    paddingBottom: 14,
  },
  subtitle: {
    marginTop: 2,
  },
  chart: {
    marginTop: 12,
  },
  legend: {
    flexDirection: 'row',
    gap: 16,
    marginTop: 8,
  },
  legendItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  legendLine: {
    width: 14,
    height: 2,
    backgroundColor: colors.ink,
  },
  section: {
    gap: 8,
  },
  seeAll: {
    paddingVertical: 8,
  },
  seeAllPressed: {
    opacity: 0.6,
  },
  row: {
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowEnd: {
    alignItems: 'flex-end',
  },
});
