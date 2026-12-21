import { drizzle, type ExpoSQLiteDatabase } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import { randomUUID } from 'expo-crypto';
import { openDatabaseAsync } from 'expo-sqlite';
import { useEffect, useState } from 'react';

import migrations from './migrations/migrations';
import * as schema from './schema';

export type Database = ExpoSQLiteDatabase<typeof schema>;

let database: Database | undefined;
let preparing: Promise<void> | undefined;

/**
 * Opens the database and applies pending migrations, once per app start. Opening is
 * async because on web SQLite runs in a worker that must load before any sync call;
 * after that, Drizzle's sync queries work on every platform.
 */
function prepareDatabase(): Promise<void> {
  preparing ??= (async () => {
    // The change listener lets useLiveQuery re-run queries when their tables change.
    const sqlite = await openDatabaseAsync('denar.db', { enableChangeListener: true });
    // Foreign keys stay off while migrating. A drizzle-kit table rebuild drops the old table,
    // which fails while other rows reference it. Its own `PRAGMA foreign_keys=OFF` does not
    // help: the migrator runs it inside a transaction, where SQLite ignores that pragma.
    await sqlite.execAsync('PRAGMA foreign_keys = OFF;');
    const opened = drizzle(sqlite, { schema });
    await migrate(opened, migrations);
    // With the checks off, verify that the migrations left no dangling reference.
    const violations = await sqlite.getAllAsync<{ table: string }>('PRAGMA foreign_key_check;');
    if (violations.length > 0) {
      const tables = [...new Set(violations.map((violation) => violation.table))].join(', ');
      throw new Error(`Foreign key check failed after migrating, in: ${tables}`);
    }
    await sqlite.execAsync('PRAGMA foreign_keys = ON;');
    database = opened;
  })();
  return preparing;
}

/** Prepares the database on first render; the app waits for `ready` before using it. */
export function useDatabaseReady(): { ready: boolean; error?: Error } {
  const [state, setState] = useState<{ ready: boolean; error?: Error }>(() => ({
    ready: database !== undefined,
  }));
  useEffect(() => {
    if (database !== undefined) return;
    prepareDatabase().then(
      () => setState({ ready: true }),
      (error: unknown) =>
        setState({
          ready: false,
          error: error instanceof Error ? error : new Error(String(error)),
        }),
    );
  }, []);
  return state;
}

/** The open database. Only valid once `useDatabaseReady` reports ready. */
export function getDb(): Database {
  if (database === undefined) throw new Error('The database is not ready yet');
  return database;
}

/** A new row id. */
export function newId(): string {
  return randomUUID();
}

/** The current instant, as stored in every timestamp column. */
export function nowIso(): string {
  return new Date().toISOString();
}
