import { DataSource } from 'typeorm';
import { createDatabaseOptions } from '../../../src/database/database.options.js';

describe('database migrations', () => {
  let dataSource: DataSource;

  beforeEach(async () => {
    dataSource = new DataSource(createDatabaseOptions(':memory:'));
    await dataSource.initialize();
  });

  afterEach(async () => {
    await dataSource.destroy();
  });

  it('creates a schema that matches the entities', async () => {
    const pending = await dataSource.driver.createSchemaBuilder().log();

    expect(pending.upQueries.map((query) => query.query)).toEqual([]);
  });
});
