/**
 * Database Migration Runner
 * 
 * Uses Umzug to manage Sequelize migrations programmatically.
 * 
 * Usage:
 *   npm run migrate         # Run all pending migrations
 *   npm run migrate:undo    # Revert the last migration
 */

import path from 'path';
import { Umzug, SequelizeStorage } from 'umzug';
import { sequelize } from '../models';

const umzug = new Umzug({
  migrations: {
    glob: path.join(__dirname, '../migrations/*.{ts,js}'),
    resolve: ({ name, path: migrationPath, context }) => {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const migration = require(migrationPath!);
      return {
        name,
        up: async () => migration.up(context),
        down: async () => migration.down(context),
      };
    },
  },
  context: sequelize.getQueryInterface(),
  storage: new SequelizeStorage({ sequelize, tableName: 'sequelize_meta' }),
  logger: console,
});

async function main() {
  const command = process.argv[2];

  try {
    await sequelize.authenticate();
    console.log('Database connection established.');

    if (command === '--undo') {
      const reverted = await umzug.down();
      if (reverted.length === 0) {
        console.log('No migrations to revert.');
      } else {
        console.log(`Reverted migration: ${reverted.map(m => m.name).join(', ')}`);
      }
    } else {
      const pending = await umzug.pending();
      if (pending.length === 0) {
        console.log('No pending migrations. Database is up to date.');
      } else {
        console.log(`Running ${pending.length} pending migration(s)...`);
        const executed = await umzug.up();
        console.log(`Executed migrations: ${executed.map(m => m.name).join(', ')}`);
      }
    }

    console.log('Migration complete.');
    process.exit(0);
  } catch (error) {
    console.error('Migration failed:', error);
    process.exit(1);
  }
}

main();
