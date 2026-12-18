import { zodResolver } from '@hookform/resolvers/zod';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { StyleSheet, View } from 'react-native';
import { z } from 'zod';

import {
  AccountAvatar,
  accountIcons,
  isAccountIcon,
  type AccountIcon,
} from '@/components/account-avatar';
import { Button } from '@/components/button';
import { Icon } from '@/components/icon';
import { PressableScale } from '@/components/pressable-scale';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { SheetHeader } from '@/components/sheet-header';
import { TextField } from '@/components/text-field';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { copy } from '@/copy/id';
import {
  createAccount,
  setAccountArchived,
  updateAccount,
  useAccountHasTransactions,
  useAccounts,
  type AccountWithBalance,
} from '@/db/accounts';
import { accountTypes, currencies, type AccountType } from '@/db/schema';
import { currencySymbol, formatAmount, formatMoney, parseAmount } from '@/lib/money';
import { colors, radius, shadows, surfaces, touchTarget } from '@/theme';

const NAME_MAX_LENGTH = 40;

const defaultIcon: Record<AccountType, AccountIcon> = {
  bank: 'bank',
  ewallet: 'wallet',
  cash: 'cash',
};

const typeOptions = accountTypes.map((type) => ({ value: type, label: copy.akun.types[type] }));
const currencyOptions = currencies.map((currency) => ({ value: currency, label: currency }));

const fieldsSchema = z.object({
  name: z.string().trim().min(1, copy.akunForm.nameRequired).max(NAME_MAX_LENGTH),
  type: z.enum(accountTypes),
  currency: z.enum(currencies),
  openingBalance: z.string(),
  color: z.string(),
  icon: z.enum(accountIcons),
});
const amountFieldsSchema = fieldsSchema.pick({ openingBalance: true, currency: true });

/** An empty field means a zero opening balance. */
function parseOpeningBalance(values: z.infer<typeof amountFieldsSchema>): number | null {
  return parseAmount(values.openingBalance.trim() || '0', values.currency);
}

const formSchema = fieldsSchema
  .refine((values) => parseOpeningBalance(values) !== null, {
    path: ['openingBalance'],
    message: copy.common.invalidAmount,
    // Check the amount even while another field, such as the name, is still invalid.
    when: (payload) => amountFieldsSchema.safeParse(payload.value).success,
  })
  // The refinement above guarantees the amount parses.
  .transform((values) => ({ ...values, openingBalance: parseOpeningBalance(values)! }));

type FormInput = z.input<typeof formSchema>;

function close() {
  if (router.canGoBack()) router.back();
  else router.replace('/akun');
}

/** Create an account, or edit one when an `id` is given. */
export default function AccountFormScreen() {
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { accounts, loaded } = useAccounts();
  const account = id === undefined ? undefined : accounts.find((item) => item.id === id);

  if (id !== undefined && account === undefined) {
    return (
      <Screen top={16}>
        <SheetHeader title={copy.akunForm.editTitle} onBack={close} />
        {loaded && (
          <ThemedText type="body" tone="secondary">
            {copy.akunForm.notFound}
          </ThemedText>
        )}
      </Screen>
    );
  }
  return <AccountForm key={account?.id ?? 'new'} account={account} />;
}

function defaultValues(account: AccountWithBalance | undefined): FormInput {
  if (account === undefined) {
    return {
      name: '',
      type: 'bank',
      currency: 'IDR',
      openingBalance: '',
      color: colors.account[0],
      icon: defaultIcon.bank,
    };
  }
  return {
    name: account.name,
    type: account.type,
    currency: account.currency,
    openingBalance: formatAmount(account.openingBalance, account.currency),
    color: account.color,
    icon: isAccountIcon(account.icon) ? account.icon : defaultIcon[account.type],
  };
}

function AccountForm({ account }: { account: AccountWithBalance | undefined }) {
  // Live, so it locks as soon as a reconciliation adds the first transaction.
  const currencyLocked = useAccountHasTransactions(account?.id);
  const { control, handleSubmit, getValues, setValue } = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: defaultValues(account),
  });
  const currency = useWatch({ control, name: 'currency' });
  const color = useWatch({ control, name: 'color' });
  const icon = useWatch({ control, name: 'icon' });
  const isArchived = account?.archivedAt != null;

  const save = handleSubmit((input) => {
    if (account === undefined) createAccount(input);
    else updateAccount(account.id, input);
    close();
  });

  const toggleArchived = () => {
    if (account === undefined) return;
    setAccountArchived(account.id, !isArchived);
    close();
  };

  return (
    <Screen top={16}>
      <SheetHeader
        title={account === undefined ? copy.akunForm.newTitle : copy.akunForm.editTitle}
        onBack={close}
      />

      {account !== undefined && (
        <ThemedView surface="glass" style={styles.balanceCard}>
          <AccountAvatar color={color} icon={icon} size={44} muted={isArchived} />
          <View style={styles.balanceText}>
            <ThemedText type="caption" tone="secondary">
              {copy.akunForm.currentBalance}
            </ThemedText>
            <ThemedText
              type="heading"
              weight="extrabold"
              tone={account.balance < 0 ? 'alert' : 'primary'}
              numberOfLines={1}>
              {formatMoney(account.balance, account.currency)}
            </ThemedText>
          </View>
          <Link href={{ pathname: '/akun/rekonsiliasi', params: { id: account.id } }} asChild>
            <Button label={copy.akunForm.reconcile} variant="field" size="sm" />
          </Link>
        </ThemedView>
      )}

      {isArchived && (
        <ThemedText type="caption" tone="secondary">
          {copy.akunForm.archivedNote}
        </ThemedText>
      )}

      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <TextField
            label={copy.akunForm.name}
            placeholder={copy.akunForm.namePlaceholder}
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            maxLength={NAME_MAX_LENGTH}
            autoCapitalize="words"
            autoFocus={account === undefined}
            returnKeyType="next"
            error={fieldState.error?.message}
          />
        )}
      />

      <View style={styles.group}>
        <ThemedText type="caption" weight="semibold" tone="secondary">
          {copy.akunForm.type}
        </ThemedText>
        <Controller
          control={control}
          name="type"
          render={({ field }) => (
            <SegmentedControl
              options={typeOptions}
              value={field.value}
              accessibilityLabel={copy.akunForm.type}
              onChange={(type) => {
                // Follow the type with its icon unless one was picked by hand.
                if (getValues('icon') === defaultIcon[field.value]) {
                  setValue('icon', defaultIcon[type]);
                }
                field.onChange(type);
              }}
            />
          )}
        />
      </View>

      <View style={styles.group}>
        <ThemedText type="caption" weight="semibold" tone="secondary">
          {copy.akunForm.currency}
        </ThemedText>
        {currencyLocked ? (
          <ThemedView surface="glass" style={styles.lockedCurrency}>
            <ThemedText type="label" weight="semibold">
              {currency}
            </ThemedText>
            <ThemedText type="small" tone="secondary" style={styles.flex}>
              {copy.akunForm.currencyLocked}
            </ThemedText>
          </ThemedView>
        ) : (
          <Controller
            control={control}
            name="currency"
            render={({ field }) => (
              <SegmentedControl
                options={currencyOptions}
                value={field.value}
                onChange={field.onChange}
                accessibilityLabel={copy.akunForm.currency}
              />
            )}
          />
        )}
      </View>

      <Controller
        control={control}
        name="openingBalance"
        render={({ field, fieldState }) => (
          <TextField
            label={copy.akunForm.openingBalance}
            prefix={currencySymbol(currency)}
            placeholder="0"
            value={field.value}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            keyboardType={currency === 'USD' ? 'decimal-pad' : 'number-pad'}
            error={fieldState.error?.message}
          />
        )}
      />

      <View style={styles.group}>
        <ThemedText type="caption" weight="semibold" tone="secondary">
          {copy.akunForm.color}
        </ThemedText>
        <Controller
          control={control}
          name="color"
          render={({ field }) => (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={copy.akunForm.color}
              style={styles.options}>
              {colors.account.map((swatch, index) => {
                const selected = field.value === swatch;
                return (
                  <PressableScale
                    key={swatch}
                    accessibilityRole="radio"
                    accessibilityLabel={copy.akunForm.colorOption(index + 1)}
                    accessibilityState={{ selected }}
                    onPress={() => field.onChange(swatch)}
                    scaleTo={0.9}
                    style={[styles.option, selected && styles.optionSelected]}>
                    <View style={[styles.swatch, { backgroundColor: swatch }]} />
                  </PressableScale>
                );
              })}
            </View>
          )}
        />
      </View>

      <View style={styles.group}>
        <ThemedText type="caption" weight="semibold" tone="secondary">
          {copy.akunForm.icon}
        </ThemedText>
        <Controller
          control={control}
          name="icon"
          render={({ field }) => (
            <View
              accessibilityRole="radiogroup"
              accessibilityLabel={copy.akunForm.icon}
              style={styles.options}>
              {accountIcons.map((name) => {
                const selected = field.value === name;
                return (
                  <PressableScale
                    key={name}
                    accessibilityRole="radio"
                    accessibilityLabel={copy.akunForm.icons[name]}
                    accessibilityState={{ selected }}
                    onPress={() => field.onChange(name)}
                    scaleTo={0.9}
                    style={[
                      styles.option,
                      styles.iconOption,
                      selected && styles.iconOptionSelected,
                    ]}
                    pressedStyle={!selected && styles.iconOptionPressed}>
                    <Icon name={name} size={20} color={selected ? colors.onInk : colors.text} />
                  </PressableScale>
                );
              })}
            </View>
          )}
        />
      </View>

      <Button label={copy.common.save} size="xl" onPress={() => save()} style={styles.save} />

      {account !== undefined && (
        <Button
          label={isArchived ? copy.akunForm.unarchive : copy.akunForm.archive}
          variant="ghost"
          onPress={toggleArchived}
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  balanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 14,
    borderRadius: radius.panel,
  },
  balanceText: {
    flex: 1,
    minWidth: 0,
  },
  group: {
    gap: 8,
  },
  lockedCurrency: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: radius.row,
  },
  options: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  option: {
    width: touchTarget,
    height: touchTarget,
    borderRadius: radius.pill,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  optionSelected: {
    borderColor: colors.ink,
  },
  swatch: {
    width: 32,
    height: 32,
    borderRadius: radius.pill,
  },
  iconOption: {
    ...surfaces.raised,
    borderWidth: 0,
  },
  iconOptionSelected: {
    backgroundColor: colors.ink,
    boxShadow: shadows.raised,
  },
  iconOptionPressed: {
    backgroundColor: '#FFFFFF',
  },
  save: {
    marginTop: 8,
  },
});
