/**
 * Money display. Amounts are integers in the smallest unit: rupiah for IDR, cents for USD.
 * All money formatting in the app goes through this file.
 */

export type Currency = 'IDR' | 'USD';

type SignDisplay = 'auto' | 'always';

const groupedInteger = new Intl.NumberFormat('id-ID', { maximumFractionDigits: 0 });
const groupedCents = new Intl.NumberFormat('id-ID', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const symbols: Record<Currency, string> = { IDR: 'Rp', USD: 'US$' };

/** "Rp" or "US$", for the prefix of an amount field. */
export function currencySymbol(currency: Currency): string {
  return symbols[currency];
}

/** Digits with id-ID grouping and no symbol: 28000 → "28.000". */
export function formatAmount(amount: number, currency: Currency = 'IDR'): string {
  const value = Math.abs(amount);
  if (currency === 'USD') {
    return value % 100 === 0 ? groupedInteger.format(value / 100) : groupedCents.format(value / 100);
  }
  return groupedInteger.format(value);
}

const IDR_INPUT = /^(?:\d{1,3}(?:\.\d{3})+|\d+)$/;
const USD_INPUT = /^(\d{1,3}(?:\.\d{3})+|\d+)(?:,(\d{1,2}))?$/;
const USD_INPUT_DOT_DECIMAL = /^(\d+)\.(\d{1,2})$/;

/**
 * Reads a typed, non-negative amount into the smallest unit, or null when it is not valid.
 * Accepts what `formatAmount` writes: IDR "28000" or "28.000"; USD "120", "1.200,5" or "120,50".
 * For USD a dot followed by one or two final digits ("120.5") is read as the decimal mark.
 */
export function parseAmount(text: string, currency: Currency = 'IDR'): number | null {
  const input = text.replace(/\s/g, '');
  let value: number;
  if (currency === 'IDR') {
    if (!IDR_INPUT.test(input)) return null;
    value = Number(input.replace(/\./g, ''));
  } else {
    const match = USD_INPUT_DOT_DECIMAL.exec(input) ?? USD_INPUT.exec(input);
    if (!match) return null;
    const whole = Number(match[1].replace(/\./g, ''));
    const cents = Number((match[2] ?? '').padEnd(2, '0'));
    value = whole * 100 + cents;
  }
  return Number.isSafeInteger(value) ? value : null;
}

/**
 * 28000 → "Rp28.000", -28000 → "-Rp28.000", 12000 (USD) → "US$120".
 * With `sign: 'always'`, positive amounts get a "+" (income rows).
 */
export function formatMoney(
  amount: number,
  currency: Currency = 'IDR',
  { sign = 'auto' }: { sign?: SignDisplay } = {},
): string {
  const prefix = amount < 0 ? '-' : sign === 'always' && amount > 0 ? '+' : '';
  return `${prefix}${symbols[currency]}${formatAmount(amount, currency)}`;
}
