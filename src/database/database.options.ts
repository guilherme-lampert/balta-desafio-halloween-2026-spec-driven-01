import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import type { DataSourceOptions } from 'typeorm';
import { DB_PATH } from '../config/app.config.js';
import { PasswordEntity } from '../passwords/entities/password.entity.js';
import { CreatePasswordsTable1765224000000 } from './migrations/1765224000000-create-passwords-table.js';

const IN_MEMORY_DATABASE = ':memory:';

export function createDatabaseOptions(
  database: string = DB_PATH,
): DataSourceOptions {
  if (database !== IN_MEMORY_DATABASE) {
    mkdirSync(dirname(database), { recursive: true });
  }

  return {
    type: 'better-sqlite3',
    database,
    entities: [PasswordEntity],
    migrations: [CreatePasswordsTable1765224000000],
    synchronize: false,
    migrationsRun: true,
  };
}
