/**
 * Applies the drizzle-kit migrations to a database that already holds data, the way an
 * installed app meets a new migration: foreign keys off around the migrations, as in
 * src/db/client.ts. Table rebuilds (DROP TABLE + rename) must keep every row and leave
 * no dangling reference.
 *
 * Plain JS: the repo has no @types/node for node:sqlite, node:fs and node:path.
 */
const { readFileSync } = require('node:fs');
const { join } = require('node:path');
const { DatabaseSync } = require('node:sqlite');

const migrationsDir = join(__dirname, 'migrations');
const journal = JSON.parse(readFileSync(join(migrationsDir, 'meta', '_journal.json'), 'utf8'));

/** The statements of one migration, split the way the Drizzle migrator splits them. */
function statements(tag) {
  return readFileSync(join(migrationsDir, `${tag}.sql`), 'utf8')
    .split('--> statement-breakpoint')
    .map((statement) => statement.trim())
    .filter((statement) => statement.length > 0);
}

/** Runs one migration in its own transaction, like the migrator does. */
function applyMigration(db, tag) {
  db.exec('BEGIN');
  try {
    for (const statement of statements(tag)) db.exec(statement);
    db.exec('COMMIT');
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

describe('migrations', () => {
  it('keep existing accounts and transactions, with valid foreign keys', () => {
    // node:sqlite turns foreign keys on by default; the app turns them off while migrating.
    const db = new DatabaseSync(':memory:', { enableForeignKeyConstraints: false });
    expect(db.prepare('PRAGMA foreign_keys').get().foreign_keys).toBe(0);

    const [first, ...rest] = journal.entries;
    applyMigration(db, first.tag);

    const now = '2026-12-01T00:00:00.000Z';
    db.prepare(
      `INSERT INTO accounts (id, created_at, updated_at, name, type, currency, opening_balance, color, icon)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run('account-1', now, now, 'myBCA', 'bank', 'IDR', 1500000, '#2F6FDB', 'bank');
    db.prepare(
      `INSERT INTO transactions (id, created_at, updated_at, kind, amount, account_id, occurred_at, excluded_from_budget)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
    ).run('transaction-1', now, now, 'adjustment', -50000, 'account-1', now, 1);

    for (const entry of rest) applyMigration(db, entry.tag);

    const ids = (table) =>
      db
        .prepare(`SELECT id FROM ${table}`)
        .all()
        .map((row) => row.id);
    expect(ids('accounts')).toEqual(['account-1']);
    expect(ids('transactions')).toEqual(['transaction-1']);
    expect(db.prepare('PRAGMA foreign_key_check').all()).toEqual([]);
    db.close();
  });
});
