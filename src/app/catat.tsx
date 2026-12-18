import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, TextInput, View, type ViewStyle } from 'react-native';

import { Button, IconButton } from '@/components/button';
import { ChipPicker } from '@/components/chip-picker';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import { formatAmount, formatMoney } from '@/lib/money';
import {
  sampleAccounts,
  sampleAllowance,
  sampleCatatDefaults,
  sampleCategories,
} from '@/mocks/sample-data';
import { colors, fontFamily, radius, shadows, touchTarget } from '@/theme';

type Kind = 'expense' | 'income' | 'transfer';

const kinds: Kind[] = ['expense', 'income', 'transfer'];
const kindOptions = kinds.map((value) => ({ value, label: copy.catat.kinds[value] }));

/** Up to Rp99.999.999. */
const MAX_DIGITS = 8;
const KEY_ROWS = [
  ['1', '2', '3'],
  ['4', '5', '6'],
  ['7', '8', '9'],
  ['000', '0', 'del'],
] as const;
type Key = (typeof KEY_ROWS)[number][number];

function isKind(value: unknown): value is Kind {
  return kinds.includes(value as Kind);
}

type Impact = { text: string; tone: 'neutral' | 'ok' | 'over' };

function impactOf(kind: Kind, amount: number, remainingToday: number): Impact {
  if (kind === 'income') return { text: copy.catat.impact.income, tone: 'neutral' };
  if (kind === 'transfer') return { text: copy.catat.impact.transfer, tone: 'neutral' };
  const left = remainingToday - amount;
  return left >= 0
    ? { text: copy.catat.impact.remaining(formatMoney(left)), tone: 'ok' }
    : { text: copy.catat.impact.over(formatMoney(-left)), tone: 'over' };
}

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/');
}

export default function CatatScreen() {
  const params = useLocalSearchParams<{ kind?: string }>();
  const [kind, setKind] = useState<Kind>(isKind(params.kind) ? params.kind : 'expense');
  const [digits, setDigits] = useState(String(sampleCatatDefaults.amount));
  const [accountId, setAccountId] = useState(sampleCatatDefaults.accountId);
  const [categoryId, setCategoryId] = useState(sampleCatatDefaults.categoryId);
  const [note, setNote] = useState('');

  const amount = Number(digits || '0');
  const impact = impactOf(kind, amount, sampleAllowance.today - sampleAllowance.spentToday);

  const press = (key: Key) =>
    setDigits((current) => {
      if (key === 'del') return current.slice(0, -1);
      const next = (current + key).replace(/^0+/, '');
      return next.length > MAX_DIGITS ? current : next;
    });

  return (
    <Screen top={16} contentStyle={styles.content}>
      <View style={styles.header}>
        <IconButton icon="chevronLeft" accessibilityLabel={copy.common.back} onPress={close} />
        <ThemedText type="heading" accessibilityRole="header">
          {copy.catat.title}
        </ThemedText>
        <View style={styles.headerSpacer} />
      </View>

      <SegmentedControl
        options={kindOptions}
        value={kind}
        onChange={setKind}
        accessibilityLabel={copy.catat.kindGroup}
      />

      <ThemedView surface="glass" style={styles.amountCard}>
        <ThemedText type="caption" weight="semibold" tone="secondary">
          {copy.catat.amount}
        </ThemedText>
        <View style={styles.amountRow} accessibilityLiveRegion="polite">
          <ThemedText type="heading" tone="tertiary" style={styles.currency}>
            {copy.catat.currency}
          </ThemedText>
          <ThemedText type="display">{formatAmount(amount)}</ThemedText>
        </View>
        <View style={[styles.impact, impactStyle[impact.tone]]}>
          <View style={[styles.impactDot, impactDotStyle[impact.tone]]} />
          <ThemedText
            type="caption"
            weight="semibold"
            tone={impact.tone === 'over' ? 'inverse' : impact.tone === 'ok' ? 'primary' : 'heading'}>
            {impact.text}
          </ThemedText>
        </View>
        <TextInput
          value={note}
          onChangeText={setNote}
          placeholder={copy.catat.notePlaceholder}
          placeholderTextColor={colors.textTertiary}
          accessibilityLabel={copy.catat.note}
          style={styles.note}
        />
      </ThemedView>

      <ChipPicker
        label={copy.catat.account}
        options={sampleAccounts}
        value={accountId}
        onChange={setAccountId}
      />
      <ChipPicker
        label={copy.catat.category}
        options={sampleCategories}
        value={categoryId}
        onChange={setCategoryId}
      />

      <View style={styles.keypad}>
        {KEY_ROWS.map((row) => (
          <View key={row.join()} style={styles.keyRow}>
            {row.map((key) => (
              <PressableScale
                key={key}
                accessibilityRole="button"
                accessibilityLabel={key === 'del' ? copy.catat.deleteDigit : key}
                onPress={() => press(key)}
                scaleTo={0.94}
                style={styles.key}
                pressedStyle={styles.keyPressed}>
                {key === 'del' ? (
                  <Icon name="backspace" size={24} />
                ) : (
                  <ThemedText type="title" weight="semibold" style={styles.keyLabel}>
                    {key}
                  </ThemedText>
                )}
              </PressableScale>
            ))}
          </View>
        ))}
      </View>

      <Button label={copy.catat.save} size="xl" onPress={close} />
    </Screen>
  );
}

const impactStyle: Record<Impact['tone'], ViewStyle> = {
  neutral: { backgroundColor: 'rgba(0, 0, 0, 0.06)' },
  ok: { backgroundColor: 'rgba(0, 0, 0, 0.06)' },
  over: { backgroundColor: colors.ink },
};

const impactDotStyle: Record<Impact['tone'], ViewStyle> = {
  neutral: { backgroundColor: colors.muted },
  ok: { backgroundColor: colors.ink },
  over: { backgroundColor: colors.alertDotOnInk },
};

const styles = StyleSheet.create({
  content: {
    gap: 12,
  },
  header: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  headerSpacer: {
    width: touchTarget,
  },
  amountCard: {
    borderRadius: radius.card,
    paddingVertical: 18,
    paddingHorizontal: 20,
  },
  amountRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 6,
    marginTop: 4,
  },
  currency: {
    fontSize: 22,
    lineHeight: 28,
  },
  impact: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 10,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: radius.pill,
  },
  impactDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  note: {
    height: touchTarget,
    marginTop: 14,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.hairline,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    color: colors.text,
    fontFamily: fontFamily.regular,
    fontSize: 14,
  },
  keypad: {
    gap: 8,
  },
  keyRow: {
    flexDirection: 'row',
    gap: 8,
  },
  key: {
    flex: 1,
    height: 46,
    borderRadius: radius.key,
    borderWidth: 1,
    borderColor: colors.glassBorder,
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    boxShadow: shadows.key,
    alignItems: 'center',
    justifyContent: 'center',
  },
  keyPressed: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
  },
  keyLabel: {
    fontSize: 22,
    lineHeight: 28,
    letterSpacing: 0,
  },
});
