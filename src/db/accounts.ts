import { and, asc, eq, isNotNull, isNull, or, sql } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';
import { useMemo } from 'react';

import { getDb, newId, nowIso, type Database } from '@/db/client';
import { accounts, transactions, type Account } from '@/db/schema';
import {
  computeBalance,
  emptyTotals,
  reconciliationAdjustment,
  totalsByAccount,
  type KindTotalRow,
  type TransferInRow,
} from '@/services/balance';

export type AccountInput = Pick<
  Account,
  'name' | 'type' | 'currency' | 'openingBalance' | 'color' | 'icon'
>;
export type AccountWithBalance = Account & { balance: number };

type Executor = Pick<Database, 'select'>;

/** Sums of `amount` per account and kind; optionally for one account. */
function kindTotalsQuery(executor: Executor, accountId?: string) {
  return executor
    .select({
      accountId: transactions.accountId,
      kind: transactions.kind,
      total: sql<number>`sum(${transactions.amount})`.mapWith(Number),
    })
    .from(transactions)
    .where(
      and(
        isNull(transactions.deletedAt),
        accountId === undefined ? undefined : eq(transactions.accountId, accountId),
      ),
    )
    .groupBy(transactions.accountId, transactions.kind);
}

/** Sums of what transfers brought in, per receiving account; optionally for one account. */
function transferInTotalsQuery(executor: Executor, accountId?: string) {
  return executor
    .select({
      accountId: sql<string>`${transactions.toAccountId}`,
      total: sql<number>`sum(coalesce(${transactions.toAmount}, ${transactions.amount}))`.mapWith(
        Number,
      ),
    })
    .from(transactions)
    .where(
      and(
        isNull(transactions.deletedAt),
        eq(transactions.kind, 'transfer'),
        accountId === undefined
          ? isNotNull(transactions.toAccountId)
          : eq(transactions.toAccountId, accountId),
      ),
    )
    .groupBy(transactions.toAccountId);
}

function accountsQuery(executor: Executor) {
  return executor
    .select()
    .from(accounts)
    .where(isNull(accounts.deletedAt))
    .orderBy(asc(accounts.createdAt));
}

/** Every account that is not deleted, archived ones included, with its computed balance. */
export function useAccounts() {
  // useLiveQuery keeps the first query it gets, so building them on each render is cheap.
  const db = getDb();
  const accountRows = useLiveQuery(accountsQuery(db));
  const kindRows = useLiveQuery(kindTotalsQuery(db));
  const transferInRows = useLiveQuery(transferInTotalsQuery(db));

  const list = useMemo<AccountWithBalance[]>(() => {
    const totals = totalsByAccount(
      kindRows.data as KindTotalRow[],
      transferInRows.data as TransferInRow[],
    );
    return accountRows.data.map((account) => ({
      ...account,
      balance: computeBalance(account.openingBalance, totals.get(account.id) ?? emptyTotals),
    }));
  }, [accountRows.data, kindRows.data, transferInRows.data]);

  return {
    accounts: list,
    loaded: accountRows.updatedAt !== undefined,
    error: accountRows.error ?? kindRows.error ?? transferInRows.error,
  };
}

function balanceOf(executor: Executor, account: Account): number {
  const totals = totalsByAccount(
    kindTotalsQuery(executor, account.id).all(),
    transferInTotalsQuery(executor, account.id).all(),
  );
  return computeBalance(account.openingBalance, totals.get(account.id) ?? emptyTotals);
}

function findAccount(executor: Executor, id: string): Account {
  const account = executor
    .select()
    .from(accounts)
    .where(and(eq(accounts.id, id), isNull(accounts.deletedAt)))
    .get();
  if (!account) throw new Error(`Account ${id} not found`);
  return account;
}

/** At most one transaction that leaves or enters the account. */
function anyTransactionQuery(executor: Executor, id: string) {
  return executor
    .select({ id: transactions.id })
    .from(transactions)
    .where(
      and(
        isNull(transactions.deletedAt),
        or(eq(transactions.accountId, id), eq(transactions.toAccountId, id)),
      ),
    )
    .limit(1);
}

/** True when any transaction leaves or enters the account. */
export function accountHasTransactions(id: string): boolean {
  return anyTransactionQuery(getDb(), id).get() !== undefined;
}

/** Live `accountHasTransactions`; false for an account not created yet. */
export function useAccountHasTransactions(id: string | undefined): boolean {
  const { data } = useLiveQuery(anyTransactionQuery(getDb(), id ?? ''), [id]);
  return id !== undefined && data.length > 0;
}

export function createAccount(input: AccountInput): string {
  const id = newId();
  getDb()
    .insert(accounts)
    .values({ id, ...input })
    .run();
  return id;
}

/** The currency is fixed once the account has transactions: their amounts are in it. */
export function updateAccount(id: string, input: AccountInput): void {
  getDb().transaction((tx) => {
    const current = findAccount(tx, id);
    if (input.currency !== current.currency && accountHasTransactions(id)) {
      throw new Error('Cannot change the currency of an account with transactions');
    }
    tx.update(accounts).set(input).where(eq(accounts.id, id)).run();
  });
}

/** Archived accounts leave the input forms but keep their history. */
export function setAccountArchived(id: string, archived: boolean): void {
  getDb()
    .update(accounts)
    .set({ archivedAt: archived ? nowIso() : null })
    .where(eq(accounts.id, id))
    .run();
}

/**
 * Brings the account to its real balance with one adjustment transaction for the
 * difference. Returns the adjustment, or null when the balance already matched.
 */
export function reconcileAccount(id: string, actualBalance: number): number | null {
  return getDb().transaction((tx) => {
    const account = findAccount(tx, id);
    const adjustment = reconciliationAdjustment(balanceOf(tx, account), actualBalance);
    if (adjustment === null) return null;
    tx.insert(transactions)
      .values({
        id: newId(),
        kind: 'adjustment',
        amount: adjustment,
        accountId: id,
        occurredAt: nowIso(),
        source: 'manual',
        // Adjustments never count as spending.
        excludedFromBudget: true,
      })
      .run();
    return adjustment;
  });
}
