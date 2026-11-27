import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-sqlite'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.run(sql`CREATE TABLE \`download_settings\` (
  	\`id\` integer PRIMARY KEY NOT NULL,
  	\`source\` text DEFAULT 'server' NOT NULL,
  	\`cdn_base_u_r_l\` text,
  	\`oss_base_u_r_l\` text,
  	\`updated_at\` text,
  	\`created_at\` text
  );
  `)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.run(sql`DROP TABLE \`download_settings\`;`)
}
