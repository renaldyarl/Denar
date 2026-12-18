/**
 * Account balances. A balance is never stored: it is always computed from the opening
 * balance and the account's transactions. All amounts are integers in the smallest unit
 * of the account's currency.
 */
import type { TransactionKind } from '@/db/schema';

/** Transaction sums for one account. */
export type BalanceTotals = {
  income: number;
  expense: number;
  transferOut: number;
  transferIn: number;
  /** Signed: positive adjustments raise the balance. */
  adjustment: number;
};

export const emptyTotals: Readonly<BalanceTotals> = {
  income: 0,
  expense: 0,
  transferOut: 0,
  transferIn: 0,
  adjustment: 0,
};

/** opening + Σ income − Σ expense − Σ transfer out + Σ transfer in + Σ adjustment */
export function computeBalance(openingBalance: number, totals: BalanceTotals): number {
  return (
    openingBalance +
    totals.income -
    totals.expense -
    totals.transferOut +
    totals.transferIn +
    totals.adjustment
  );
}

/** Sum of `amount` per account and kind, counting each transaction on its own account. */
export type KindTotalRow = { accountId: string; kind: TransactionKind; total: number };
/** Sum of what transfers brought into an account (`to_amount`, or `amount` when null). */
export type TransferInRow = { accountId: string; total: number };

const totalsKey: Record<TransactionKind, keyof BalanceTotals> = {
  income: 'income',
  expense: 'expense',
  transfer: 'transferOut',
  adjustment: 'adjustment',
};

/** Folds grouped database sums into per-account totals. */
export function totalsByAccount(
  kindRows: readonly KindTotalRow[],
  transferInRows: readonly TransferInRow[],
): Map<string, BalanceTotals> {
  const byAccount = new Map<string, BalanceTotals>();
  const totalsFor = (accountId: string) => {
    let totals = byAccount.get(accountId);
    if (!totals) {
      totals = { ...emptyTotals };
      byAccount.set(accountId, totals);
    }
    return totals;
  };
  for (const row of kindRows) totalsFor(row.accountId)[totalsKey[row.kind]] += row.total;
  for (const row of transferInRows) totalsFor(row.accountId).transferIn += row.total;
  return byAccount;
}

/**
 * The adjustment that brings the app's balance to the real one ("rekonsiliasi"), or null
 * when they already match.
 */
export function reconciliationAdjustment(computed: number, actual: number): number | null {
  if (!Number.isSafeInteger(computed) || !Number.isSafeInteger(actual)) {
    throw new RangeError('Balances must be integers in the smallest currency unit');
  }
  const difference = actual - computed;
  return difference === 0 ? null : difference;
}
