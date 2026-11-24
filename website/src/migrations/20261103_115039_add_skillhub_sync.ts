import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`skills\` ADD \`skillhub_slug\` text;`)
  await db.run(sql`ALTER TABLE \`skills\` ADD \`skillhub_owner\` text;`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`ALTER TABLE \`skills\` DROP COLUMN \`skillhub_slug\`;`)
  await db.run(sql`ALTER TABLE \`skills\` DROP COLUMN \`skillhub_owner\`;`)
}
