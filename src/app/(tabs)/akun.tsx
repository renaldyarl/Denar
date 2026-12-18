import { Link } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { AccountAvatar } from '@/components/account-avatar';
import { Button, IconButton } from '@/components/button';
import { Icon } from '@/components/icon';
import { ListRow, RowLeading } from '@/components/list-row';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import { useAccounts, type AccountWithBalance } from '@/db/accounts';
import { useUsdRate } from '@/db/settings';
import { formatMoney } from '@/lib/money';
import { colors, radius, surfaces } from '@/theme';

function sumBalances(accounts: AccountWithBalance[], currency: 'IDR' | 'USD'): number {
  return accounts.reduce(
    (total, account) => (account.currency === currency ? total + account.balance : total),
    0,
  );
}

/** Accounts with their computed balances, plus app settings. */
export default function AkunScreen() {
  const { accounts, loaded } = useAccounts();
  const { rate } = useUsdRate();
  const [showArchived, setShowArchived] = useState(false);

  const active = accounts.filter((account) => account.archivedAt === null);
  const archived = accounts.filter((account) => account.archivedAt !== null);
  const hasUsd = active.some((account) => account.currency === 'USD');

  return (
    <Screen withTabBar>
      <View style={styles.header}>
        <ThemedText type="title" accessibilityRole="header">
          {copy.akun.title}
        </ThemedText>
        <Link href="/akun/form" asChild>
          <IconButton icon="plus" accessibilityLabel={copy.akun.add} />
        </Link>
      </View>

      <ThemedView surface="ink" style={styles.totalCard}>
        <ThemedText type="caption" tone="inverseSecondary">
          {copy.akun.totalBalance}
        </ThemedText>
        <ThemedText
          type="display"
          weight="extrabold"
          tone="inverse"
          numberOfLines={1}
          adjustsFontSizeToFit
          style={styles.totalAmount}>
          {formatMoney(sumBalances(active, 'IDR'))}
        </ThemedText>
        {hasUsd && (
          <ThemedText type="caption" tone="inverseSecondary">
            {copy.akun.totalUsd(formatMoney(sumBalances(active, 'USD'), 'USD'))}
          </ThemedText>
        )}
      </ThemedView>

      <View style={styles.section}>
        <ThemedText type="heading" accessibilityRole="header">
          {copy.akun.accountsSection}
        </ThemedText>

        {loaded && active.length === 0 && (
          <ThemedView surface="glass" style={styles.empty}>
            <ThemedText type="body" weight="semibold">
              {copy.akun.emptyTitle}
            </ThemedText>
            <ThemedText type="caption" tone="secondary">
              {copy.akun.emptyBody}
            </ThemedText>
            <Link href="/akun/form" asChild>
              <Button label={copy.akun.add} icon="plus" style={styles.emptyButton} />
            </Link>
          </ThemedView>
        )}

        {active.map((account) => (
          <AccountRow key={account.id} account={account} />
        ))}

        {archived.length > 0 && (
          <Pressable
            onPress={() => setShowArchived((shown) => !shown)}
            accessibilityRole="button"
            accessibilityState={{ expanded: showArchived }}
            hitSlop={8}
            style={({ pressed }) => [styles.toggle, pressed && styles.togglePressed]}>
            <ThemedText type="caption" weight="semibold" tone="secondary">
              {showArchived ? copy.akun.hideArchived : copy.akun.showArchived(archived.length)}
            </ThemedText>
          </Pressable>
        )}
        {showArchived &&
          archived.map((account) => <AccountRow key={account.id} account={account} />)}
      </View>

      <View style={styles.section}>
        <ThemedText type="heading" accessibilityRole="header">
          {copy.akun.settingsSection}
        </ThemedText>
        <Link href="/akun/kurs" asChild>
          <PressableScale
            accessibilityRole="button"
            style={styles.row}
            pressedStyle={styles.rowPressed}>
            <ListRow
              leading={
                <RowLeading>
                  <Icon name="repeat" size={18} />
                </RowLeading>
              }
              title={copy.akun.usdRate}
              subtitle={
                rate === null ? copy.akun.usdRateUnset : copy.akun.usdRateValue(formatMoney(rate))
              }
              trailing={<Icon name="chevronRight" size={18} color={colors.textTertiary} />}
            />
          </PressableScale>
        </Link>
      </View>
    </Screen>
  );
}

function AccountRow({ account }: { account: AccountWithBalance }) {
  const isArchived = account.archivedAt !== null;
  const details = copy.akun.accountSubtitle(copy.akun.types[account.type], account.currency);
  return (
    <Link href={{ pathname: '/akun/form', params: { id: account.id } }} asChild>
      <PressableScale
        accessibilityRole="button"
        style={styles.row}
        pressedStyle={styles.rowPressed}>
        <ListRow
          leading={<AccountAvatar color={account.color} icon={account.icon} muted={isArchived} />}
          title={account.name}
          subtitle={isArchived ? `${copy.akun.archived} · ${details}` : details}
          trailing={
            <ThemedText
              type="body"
              weight="semibold"
              tone={account.balance < 0 ? 'alert' : isArchived ? 'secondary' : 'primary'}>
              {formatMoney(account.balance, account.currency)}
            </ThemedText>
          }
        />
      </PressableScale>
    </Link>
  );
}

const styles = StyleSheet.create({
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  totalCard: {
    borderRadius: radius.card,
    padding: 20,
    gap: 4,
  },
  totalAmount: {
    letterSpacing: -1.5,
  },
  section: {
    gap: 8,
  },
  empty: {
    borderRadius: radius.panel,
    padding: 18,
    gap: 6,
  },
  emptyButton: {
    alignSelf: 'flex-start',
    marginTop: 8,
  },
  row: {
    ...surfaces.glass,
    borderRadius: radius.row,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  rowPressed: {
    backgroundColor: colors.field,
  },
  toggle: {
    alignSelf: 'flex-start',
    minHeight: 44,
    justifyContent: 'center',
  },
  togglePressed: {
    opacity: 0.6,
  },
});
