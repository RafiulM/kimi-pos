import { drizzle } from 'drizzle-orm/better-sqlite3';
import Database from 'better-sqlite3';
import * as schema from './schema.js';

const dbPath = process.env.DATABASE_URL || './data/pos.db';

const sqlite = new Database(dbPath);

export const db = drizzle(sqlite, { schema });

export type DB = typeof db;
