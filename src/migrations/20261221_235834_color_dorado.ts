import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "configuracion" ALTER COLUMN "color_primario" SET DEFAULT '#DCA62A';`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "configuracion" ALTER COLUMN "color_primario" SET DEFAULT '#FFC400';`)
}
