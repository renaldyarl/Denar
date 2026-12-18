import { and, eq, isNull } from 'drizzle-orm';
import { useLiveQuery } from 'drizzle-orm/expo-sqlite';

import { getDb, newId, nowIso } from '@/db/client';
import { settings } from '@/db/schema';

/** Keys of the settings table. */
const keys = {
  /** Whole rupiah for US$1, entered by hand. Used only to convert USD spending for budget math. */
  usdRate: 'usd_idr_rate',
} as const;

function settingQuery(key: string) {
  return getDb()
    .select({ value: settings.value })
    .from(settings)
    .where(and(eq(settings.key, key), isNull(settings.deletedAt)))
    .limit(1);
}

function setSetting(key: string, value: string): void {
  const now = nowIso();
  getDb()
    .insert(settings)
    .values({ id: newId(), key, value })
    .onConflictDoUpdate({
      target: settings.key,
      set: { value, updatedAt: now, deletedAt: null },
    })
    .run();
}

/** The USD rate in whole rupiah per US$1, or null until it is set. */
export function useUsdRate(): { rate: number | null; loaded: boolean } {
  const { data, updatedAt } = useLiveQuery(settingQuery(keys.usdRate));
  const rate = data[0] ? Number(data[0].value) : null;
  return {
    rate: rate !== null && Number.isSafeInteger(rate) && rate > 0 ? rate : null,
    loaded: updatedAt !== undefined,
  };
}

export function setUsdRate(rate: number): void {
  if (!Number.isSafeInteger(rate) || rate <= 0) {
    throw new RangeError('The USD rate must be a positive whole number of rupiah');
  }
  setSetting(keys.usdRate, String(rate));
}
