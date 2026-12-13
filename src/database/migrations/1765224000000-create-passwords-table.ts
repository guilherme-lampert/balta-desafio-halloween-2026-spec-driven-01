import type { MigrationInterface, QueryRunner } from 'typeorm';

export class CreatePasswordsTable1765224000000 implements MigrationInterface {
  async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE "passwords" (` +
        `"id" varchar(36) PRIMARY KEY NOT NULL, ` +
        `"value" varchar(128) NOT NULL, ` +
        `"created_at" varchar(24) NOT NULL` +
        `)`,
    );
  }

  async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE "passwords"`);
  }
}
