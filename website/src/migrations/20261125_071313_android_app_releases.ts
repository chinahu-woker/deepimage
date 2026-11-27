import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`packages\` ADD \`version_code\` numeric;`)
  await db.run(sql`ALTER TABLE \`packages\` ADD \`abi\` text;`)
  await db.run(sql`CREATE INDEX \`packages_version_code_idx\` ON \`packages\` (\`version_code\`);`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP INDEX \`packages_version_code_idx\`;`)
  await db.run(sql`ALTER TABLE \`packages\` DROP COLUMN \`version_code\`;`)
  await db.run(sql`ALTER TABLE \`packages\` DROP COLUMN \`abi\`;`)
}
