import { formatAmount, formatMoney, parseAmount } from '@/lib/money';

describe('formatMoney', () => {
  it('formats rupiah and dollars with id-ID grouping', () => {
    expect(formatMoney(28_000)).toBe('Rp28.000');
    expect(formatMoney(-28_000)).toBe('-Rp28.000');
    expect(formatMoney(4_500_000, 'IDR', { sign: 'always' })).toBe('+Rp4.500.000');
    expect(formatMoney(12_000, 'USD')).toBe('US$120');
    expect(formatMoney(12_050, 'USD')).toBe('US$120,50');
  });
});

describe('parseAmount', () => {
  it('reads rupiah with or without grouping', () => {
    expect(parseAmount('28000')).toBe(28_000);
    expect(parseAmount('28.000')).toBe(28_000);
    expect(parseAmount(' 1.250.000 ')).toBe(1_250_000);
    expect(parseAmount('0')).toBe(0);
  });

  it('rejects rupiah that is not a whole, non-negative amount', () => {
    expect(parseAmount('')).toBeNull();
    expect(parseAmount('28,5')).toBeNull();
    expect(parseAmount('2.80')).toBeNull();
    expect(parseAmount('-500')).toBeNull();
    expect(parseAmount('12a')).toBeNull();
    expect(parseAmount('9'.repeat(20))).toBeNull();
  });

  it('reads dollars into cents', () => {
    expect(parseAmount('120', 'USD')).toBe(12_000);
    expect(parseAmount('120,5', 'USD')).toBe(12_050);
    expect(parseAmount('120,50', 'USD')).toBe(12_050);
    expect(parseAmount('1.200,05', 'USD')).toBe(120_005);
    expect(parseAmount('120.5', 'USD')).toBe(12_050);
    expect(parseAmount('1.200', 'USD')).toBe(120_000);
  });

  it('rejects malformed dollar amounts', () => {
    expect(parseAmount('120,505', 'USD')).toBeNull();
    expect(parseAmount('12.34.5', 'USD')).toBeNull();
    expect(parseAmount(',5', 'USD')).toBeNull();
  });

  it('round-trips what formatAmount writes', () => {
    for (const [amount, currency] of [
      [1_250_000, 'IDR'],
      [12_050, 'USD'],
      [120_000_00, 'USD'],
    ] as const) {
      expect(parseAmount(formatAmount(amount, currency), currency)).toBe(amount);
    }
  });
});
