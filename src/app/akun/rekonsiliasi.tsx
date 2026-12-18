import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import { AccountAvatar } from '@/components/account-avatar';
import { Button } from '@/components/button';
import { Screen } from '@/components/screen';
import { SheetHeader } from '@/components/sheet-header';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import { reconcileAccount, useAccounts, type AccountWithBalance } from '@/db/accounts';
import { currencySymbol, formatMoney, parseAmount } from '@/lib/money';
import { reconciliationAdjustment } from '@/services/balance';
import { radius } from '@/theme';

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/akun');
}

/** Match an account to its real balance with one adjustment transaction. */
export default function ReconcileScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { accounts, loaded } = useAccounts();
  const account = accounts.find((item) => item.id === id);

  if (account === undefined) {
    return (
      <Screen top={16}>
        <SheetHeader title={copy.rekonsiliasi.title} onBack={close} />
        {loaded && (
          <ThemedText type="body" tone="secondary">
            {copy.akunForm.notFound}
          </ThemedText>
        )}
      </Screen>
    );
  }
  return <ReconcileForm account={account} />;
}

function ReconcileForm({ account }: { account: AccountWithBalance }) {
  const [text, setText] = useState('');
  const actual = text.trim() === '' ? null : parseAmount(text, account.currency);
  const invalid = text.trim() !== '' && actual === null;
  const adjustment = actual === null ? null : reconciliationAdjustment(account.balance, actual);

  const submit = () => {
    if (actual === null) return;
    reconcileAccount(account.id, actual);
    close();
  };

  return (
    <Screen top={16}>
      <SheetHeader title={copy.rekonsiliasi.title} onBack={close} />

      <ThemedView surface="glass" style={styles.card}>
        <AccountAvatar color={account.color} icon={account.icon} size={44} />
        <View style={styles.cardText}>
          <ThemedText type="body" weight="semibold" numberOfLines={1}>
            {account.name}
          </ThemedText>
          <ThemedText type="caption" tone="secondary">
            {copy.rekonsiliasi.appBalance}
          </ThemedText>
        </View>
        <ThemedText
          type="heading"
          weight="extrabold"
          tone={account.balance < 0 ? 'alert' : 'primary'}>
          {formatMoney(account.balance, account.currency)}
        </ThemedText>
      </ThemedView>

      <TextField
        label={copy.rekonsiliasi.actualBalance}
        prefix={currencySymbol(account.currency)}
        large
        placeholder="0"
        value={text}
        onChangeText={setText}
        keyboardType={account.currency === 'USD' ? 'decimal-pad' : 'number-pad'}
        autoFocus
        hint={copy.rekonsiliasi.actualHint}
        error={invalid ? copy.common.invalidAmount : undefined}
      />

      {actual !== null && (
        <ThemedView surface="glass" style={styles.result} accessibilityLiveRegion="polite">
          <ThemedText type="label" tone="secondary">
            {adjustment === null ? copy.rekonsiliasi.matches : copy.rekonsiliasi.adjustment}
          </ThemedText>
          {adjustment !== null && (
            <ThemedText type="heading" weight="extrabold">
              {formatMoney(adjustment, account.currency, { sign: 'always' })}
            </ThemedText>
          )}
        </ThemedView>
      )}

      <ThemedText type="caption" tone="secondary">
        {copy.rekonsiliasi.note}
      </ThemedText>

      <Button
        label={copy.rekonsiliasi.submit}
        size="xl"
        onPress={submit}
        disabled={adjustment === null}
        accessibilityState={{ disabled: adjustment === null }}
        style={adjustment === null && styles.disabled}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.panel,
  },
  cardText: {
    flex: 1,
    minWidth: 0,
  },
  result: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: radius.row,
  },
  disabled: {
    opacity: 0.4,
  },
});
