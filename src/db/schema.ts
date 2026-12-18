/**
 * Drizzle schema: the single source of truth for the database.
 * After changing it, run `npx drizzle-kit generate`; never edit src/db/migrations by hand.
 *
 * Kept free of app and native imports (type imports only): drizzle-kit loads it in Node.
 */
import { index, integer, sqliteTable, text } from 'drizzle-orm/sqlite-core';

import type { Currency } from '../lib/money';

export const accountTypes = ['bank', 'ewallet', 'cash'] as const;
export const currencies = ['IDR', 'USD'] as const satisfies readonly Currency[];
export const transactionKinds = ['expense', 'income', 'transfer', 'adjustment'] as const;
export const transactionSources = ['manual', 'notification', 'schedule', 'import'] as const;

export type AccountType = (typeof accountTypes)[number];
export type TransactionKind = (typeof transactionKinds)[number];

/**
 * Columns every table has, so v2 sync needs no schema change.
 * `id` is a UUID set by the app. Timestamps are ISO 8601 UTC text.
 */
function syncColumns() {
  const now = () => new Date().toISOString();
  return {
    id: text('id').primaryKey(),
    createdAt: text('created_at').notNull().$defaultFn(now),
    updatedAt: text('updated_at').notNull().$defaultFn(now).$onUpdateFn(now),
    /** Soft delete. */
    deletedAt: text('deleted_at'),
  };
}

export const accounts = sqliteTable('accounts', {
  ...syncColumns(),
  name: text('name').notNull(),
  type: text('type', { enum: accountTypes }).notNull(),
  /** Fixed once the account has transactions. */
  currency: text('currency', { enum: currencies }).notNull(),
  /** In the smallest unit of `currency`: rupiah for IDR, cents for USD. */
  openingBalance: integer('opening_balance').notNull().default(0),
  color: text('color').notNull(),
  icon: text('icon').notNull(),
  /** Archived accounts leave the input forms but keep their history. */
  archivedAt: text('archived_at'),
});

/**
 * All money moves through this table. Balances are never stored; see src/services/balance.ts.
 */
export const transactions = sqliteTable(
  'transactions',
  {
    ...syncColumns(),
    kind: text('kind', { enum: transactionKinds }).notNull(),
    /**
     * In the smallest unit of the account's currency. Positive for expense, income and
     * transfer (the kind gives the direction). Signed for adjustment: positive raises the balance.
     */
    amount: integer('amount').notNull(),
    /** Transfers only: the amount arriving in `toAccountId`. Null means the same as `amount`. */
    toAmount: integer('to_amount'),
    accountId: text('account_id')
      .notNull()
      .references(() => accounts.id),
    toAccountId: text('to_account_id').references(() => accounts.id),
    // References are added when the categories, schedules, debts and notification_events tables exist.
    categoryId: text('category_id'),
    note: text('note'),
    occurredAt: text('occurred_at').notNull(),
    source: text('source', { enum: transactionSources }).notNull().default('manual'),
    excludedFromBudget: integer('excluded_from_budget', { mode: 'boolean' })
      .notNull()
      .default(false),
    /** For example the admin fee expense of a transfer. */
    linkedId: text('linked_id'),
    scheduleId: text('schedule_id'),
    debtId: text('debt_id'),
    notificationId: text('notification_id'),
  },
  (table) => [
    index('transactions_account_id_idx').on(table.accountId),
    index('transactions_to_account_id_idx').on(table.toAccountId),
    index('transactions_occurred_at_idx').on(table.occurredAt),
  ],
);

/** Key-value app settings, for example the USD rate and the last backup time. */
export const settings = sqliteTable('settings', {
  ...syncColumns(),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
});

export type Account = typeof accounts.$inferSelect;
export type Transaction = typeof transactions.$inferSelect;
