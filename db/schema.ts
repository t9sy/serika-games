import { sqliteTable, text, integer, primaryKey } from 'drizzle-orm/sqlite-core';
import { sql } from 'drizzle-orm';

// ── Users ──────────────────────────────────────
export const users = sqliteTable('user', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  emailVerified: integer('emailVerified', { mode: 'timestamp_ms' }),
  passwordHash: text('passwordHash'), // null for OAuth users
  image: text('image'),
  createdAt: text('createdAt')
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── Scores ─────────────────────────────────────
export const scores = sqliteTable('scores', {
  id: text('id')
    .primaryKey()
    .$defaultFn(() => crypto.randomUUID()),
  userId: text('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  game: text('game', { enum: ['wordle', 'tictactoe', 'tictoetak'] }).notNull(),
  result: text('result', { enum: ['win', 'loss', 'draw'] }).notNull(),
  value: integer('value'),
  createdAt: text('createdAt')
    .notNull()
    .default(sql`(datetime('now'))`),
});

// ── NextAuth required tables ────────────────────
// Schema matches @auth/drizzle-adapter official SQLite schema exactly
// See: https://authjs.dev/getting-started/adapters/drizzle

export const accounts = sqliteTable(
  'account',
  {
    userId: text('userId')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type').notNull(),
    provider: text('provider').notNull(),
    providerAccountId: text('providerAccountId').notNull(),
    refresh_token: text('refresh_token'),
    access_token: text('access_token'),
    expires_at: integer('expires_at'),
    token_type: text('token_type'),
    scope: text('scope'),
    id_token: text('id_token'),
    session_state: text('session_state'),
  },
  (account) => [
    primaryKey({ columns: [account.provider, account.providerAccountId] }),
  ]
);

export const sessions = sqliteTable('session', {
  sessionToken: text('sessionToken').primaryKey(),
  userId: text('userId')
    .notNull()
    .references(() => users.id, { onDelete: 'cascade' }),
  expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
});

export const verificationTokens = sqliteTable(
  'verificationToken',
  {
    identifier: text('identifier').notNull(),
    token: text('token').notNull(),
    expires: integer('expires', { mode: 'timestamp_ms' }).notNull(),
  },
  (vt) => [primaryKey({ columns: [vt.identifier, vt.token] })]
);

// ── Multiplayer Rooms ──────────────────────────
export const rooms = sqliteTable('room', {
  code: text('code').primaryKey(),
  game: text('game', { enum: ['tictactoe', 'tictoetak'] }).notNull(),
  state: text('state').notNull(), // JSON game state
  hostId: text('hostId'),
  guestId: text('guestId'),
  hostName: text('hostName').notNull(),
  guestName: text('guestName'),
  status: text('status', { enum: ['waiting', 'playing', 'finished'] })
    .notNull()
    .default('waiting'),
  currentPlayer: text('currentPlayer').notNull().default('X'),
  winner: text('winner'), // 'X', 'O', 'draw', or null
  createdAt: text('createdAt')
    .notNull()
    .default(sql`(datetime('now'))`),
});
