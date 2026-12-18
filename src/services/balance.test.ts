import {
  computeBalance,
  emptyTotals,
  reconciliationAdjustment,
  totalsByAccount,
} from '@/services/balance';

describe('computeBalance', () => {
  it('applies every term of the balance formula', () => {
    const balance = computeBalance(1_000_000, {
      income: 500_000,
      expense: 120_000,
      transferOut: 200_000,
      transferIn: 50_000,
      adjustment: -3_000,
    });
    expect(balance).toBe(1_000_000 + 500_000 - 120_000 - 200_000 + 50_000 - 3_000);
  });

  it('is the opening balance when there are no transactions', () => {
    expect(computeBalance(250_000, emptyTotals)).toBe(250_000);
  });
});

describe('totalsByAccount', () => {
  it('maps each kind to its term and adds incoming transfers', () => {
    const totals = totalsByAccount(
      [
        { accountId: 'bca', kind: 'income', total: 4_500_000 },
        { accountId: 'bca', kind: 'transfer', total: 200_000 },
        { accountId: 'gopay', kind: 'expense', total: 28_000 },
        { accountId: 'gopay', kind: 'adjustment', total: -1_500 },
      ],
      [{ accountId: 'gopay', total: 200_000 }],
    );

    expect(totals.get('bca')).toEqual({ ...emptyTotals, income: 4_500_000, transferOut: 200_000 });
    expect(totals.get('gopay')).toEqual({
      ...emptyTotals,
      expense: 28_000,
      transferIn: 200_000,
      adjustment: -1_500,
    });
  });

  it('a transfer moves money without changing the total across accounts', () => {
    const totals = totalsByAccount(
      [{ accountId: 'bca', kind: 'transfer', total: 200_000 }],
      [{ accountId: 'gopay', total: 200_000 }],
    );
    const bca = computeBalance(1_000_000, totals.get('bca')!);
    const gopay = computeBalance(0, totals.get('gopay')!);
    expect(bca + gopay).toBe(1_000_000);
  });

  it('does not share totals objects between accounts', () => {
    const totals = totalsByAccount([{ accountId: 'a', kind: 'income', total: 1 }], []);
    expect(emptyTotals.income).toBe(0);
    expect(totals.get('a')).not.toBe(emptyTotals);
  });
});

describe('reconciliationAdjustment', () => {
  it('is the difference from the computed balance to the real one', () => {
    expect(reconciliationAdjustment(1_476_000, 1_450_000)).toBe(-26_000);
    expect(reconciliationAdjustment(-5_000, 10_000)).toBe(15_000);
  });

  it('is null when the balances already match', () => {
    expect(reconciliationAdjustment(28_000, 28_000)).toBeNull();
  });

  it('rejects amounts that are not integers', () => {
    expect(() => reconciliationAdjustment(10.5, 20)).toThrow(RangeError);
  });
});
