/**
 * Placeholder data copied from the Denar mockup so the screens render before the
 * database exists. Shapes follow the planned tables (integer amounts, plain dates,
 * UTC instants). Replace each export with a DB query in M1, then delete this file.
 */
import type { CalendarDate } from '@/lib/dates';

export type ScheduleType = 'subscription' | 'bill' | 'installment' | 'debt' | 'income';

export type SampleSchedule = {
  id: string;
  type: ScheduleType;
  name: string;
  amount: number;
  dueDate: CalendarDate;
};

export type InboxLeg = {
  app: string;
  direction: 'out' | 'in';
  postedAt: string;
  amount: number;
};

export type SampleInboxItem =
  | {
      id: string;
      kind: 'draft';
      app: string;
      merchant: string;
      category: string;
      /** Signed: negative is money out. */
      amount: number;
      postedAt?: string;
    }
  | { id: string; kind: 'transferPair'; legs: [InboxLeg, InboxLeg] }
  | { id: string; kind: 'needsReview'; app: string };

export const sampleToday: CalendarDate = '2026-12-18';

export const sampleOwnerName = 'Renal';

export const sampleAllowance = {
  today: 66_000,
  spentToday: 41_500,
  remainingThisMonth: 882_500,
};

/** Flexible spending per day this month, day 1 first; the last entry is today. */
export const sampleDailySpending = [
  60_000, 82_000, 45_000, 70_000, 95_000, 30_000, 55_000, 120_000, 64_000, 40_000, 72_000, 58_000,
  88_000, 35_000, 66_000, 92_000, 50_000, 41_500,
];

/** Daily allowance per day this month, same length as `sampleDailySpending`. */
export const sampleDailyAllowance = sampleDailySpending.map((_, i, all) =>
  Math.round(80_000 - (14_000 * i) / (all.length - 1)),
);

export const sampleMonthSummary = {
  scheduledOut: 600_000,
  fixedIn: 4_500_000,
};

export const sampleUpcomingSchedules: SampleSchedule[] = [
  { id: 's1', type: 'subscription', name: 'Spotify', amount: 55_000, dueDate: '2026-12-20' },
  { id: 's2', type: 'debt', name: 'Bayar utang ke Raka', amount: 180_000, dueDate: '2026-12-23' },
  { id: 's3', type: 'income', name: 'Gaji', amount: 4_500_000, dueDate: '2026-12-25' },
];

/** Days this month with a schedule already marked paid. */
export const sampleSettledDates: CalendarDate[] = ['2026-12-05', '2026-12-12'];

export const sampleListener = { appCount: 7 };

export const sampleInbox: SampleInboxItem[] = [
  {
    id: 'n1',
    kind: 'draft',
    app: 'GoPay',
    merchant: 'Warung Kopi Dago',
    category: 'Kopi',
    amount: -28_000,
    postedAt: '2026-12-18T05:41:00Z',
  },
  {
    id: 'n2',
    kind: 'transferPair',
    legs: [
      { app: 'myBCA', direction: 'out', postedAt: '2026-12-18T02:14:00Z', amount: 200_000 },
      { app: 'GoPay', direction: 'in', postedAt: '2026-12-18T02:15:00Z', amount: 200_000 },
    ],
  },
  {
    id: 'n3',
    kind: 'draft',
    app: 'ShopeePay',
    merchant: 'Belanja online',
    category: 'Belanja',
    amount: -96_500,
  },
  { id: 'n4', kind: 'needsReview', app: 'SeaBank' },
];

export const sampleAccounts = [
  { id: 'mybca', name: 'myBCA' },
  { id: 'gopay', name: 'GoPay' },
  { id: 'jago', name: 'Jago' },
  { id: 'seabank', name: 'SeaBank' },
  { id: 'livin', name: 'Livin\u2019' },
  { id: 'shopeepay', name: 'ShopeePay' },
  { id: 'dana', name: 'DANA' },
  { id: 'tunai', name: 'Tunai' },
];

export const sampleCategories = [
  { id: 'makan', name: 'Makan' },
  { id: 'kopi', name: 'Kopi' },
  { id: 'transport', name: 'Transport' },
  { id: 'belanja', name: 'Belanja' },
  { id: 'hiburan', name: 'Hiburan' },
  { id: 'tagihan', name: 'Tagihan' },
];

/** What the Catat screen opens with in the mockup. */
export const sampleCatatDefaults = {
  amount: 28_000,
  accountId: 'gopay',
  categoryId: 'kopi',
};
