import path from 'node:path';
import { SqliteStorage } from './sqlite.js';
import type { StorageAdapter } from './types.js';
import { WorkerD1Storage } from './workerD1.js';

export type { StorageAdapter } from './types.js';

export function createStorage(overrides?: { sqlitePath?: string }): StorageAdapter {
  const workerUrl = process.env.CF_WORKER_URL?.trim();
  const workerSecret = process.env.WORKER_SHARED_SECRET?.trim();
  if (!overrides?.sqlitePath && workerUrl && workerSecret) {
    return new WorkerD1Storage(workerUrl, workerSecret);
  }
  const sqlitePath =
    overrides?.sqlitePath ||
    process.env.SQLITE_PATH?.trim() ||
    path.resolve(process.cwd(), 'data', 'realmforge.sqlite');
  return new SqliteStorage(sqlitePath);
}
