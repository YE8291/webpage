import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "users" ADD COLUMN "notificaciones_correo" boolean DEFAULT true;
  ALTER TABLE "areas" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_areas_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "actividades" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_actividades_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "patrocinadores" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_patrocinadores_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "temporadas" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_temporadas_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "robots" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_robots_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "herramientas" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_herramientas_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "inicio" ADD COLUMN "listo_para_revision" boolean DEFAULT false;
  ALTER TABLE "_inicio_v" ADD COLUMN "version_listo_para_revision" boolean DEFAULT false;
  CREATE INDEX "areas_listo_para_revision_idx" ON "areas" USING btree ("listo_para_revision");
  CREATE INDEX "_areas_v_version_version_listo_para_revision_idx" ON "_areas_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "actividades_listo_para_revision_idx" ON "actividades" USING btree ("listo_para_revision");
  CREATE INDEX "_actividades_v_version_version_listo_para_revision_idx" ON "_actividades_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "patrocinadores_listo_para_revision_idx" ON "patrocinadores" USING btree ("listo_para_revision");
  CREATE INDEX "_patrocinadores_v_version_version_listo_para_revision_idx" ON "_patrocinadores_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "temporadas_listo_para_revision_idx" ON "temporadas" USING btree ("listo_para_revision");
  CREATE INDEX "_temporadas_v_version_version_listo_para_revision_idx" ON "_temporadas_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "robots_listo_para_revision_idx" ON "robots" USING btree ("listo_para_revision");
  CREATE INDEX "_robots_v_version_version_listo_para_revision_idx" ON "_robots_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "herramientas_listo_para_revision_idx" ON "herramientas" USING btree ("listo_para_revision");
  CREATE INDEX "_herramientas_v_version_version_listo_para_revision_idx" ON "_herramientas_v" USING btree ("version_listo_para_revision");
  CREATE INDEX "inicio_listo_para_revision_idx" ON "inicio" USING btree ("listo_para_revision");
  CREATE INDEX "_inicio_v_version_version_listo_para_revision_idx" ON "_inicio_v" USING btree ("version_listo_para_revision");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   DROP INDEX "areas_listo_para_revision_idx";
  DROP INDEX "_areas_v_version_version_listo_para_revision_idx";
  DROP INDEX "actividades_listo_para_revision_idx";
  DROP INDEX "_actividades_v_version_version_listo_para_revision_idx";
  DROP INDEX "patrocinadores_listo_para_revision_idx";
  DROP INDEX "_patrocinadores_v_version_version_listo_para_revision_idx";
  DROP INDEX "temporadas_listo_para_revision_idx";
  DROP INDEX "_temporadas_v_version_version_listo_para_revision_idx";
  DROP INDEX "robots_listo_para_revision_idx";
  DROP INDEX "_robots_v_version_version_listo_para_revision_idx";
  DROP INDEX "herramientas_listo_para_revision_idx";
  DROP INDEX "_herramientas_v_version_version_listo_para_revision_idx";
  DROP INDEX "inicio_listo_para_revision_idx";
  DROP INDEX "_inicio_v_version_version_listo_para_revision_idx";
  ALTER TABLE "users" DROP COLUMN "notificaciones_correo";
  ALTER TABLE "areas" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_areas_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "actividades" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_actividades_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "patrocinadores" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_patrocinadores_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "temporadas" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_temporadas_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "robots" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_robots_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "herramientas" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_herramientas_v" DROP COLUMN "version_listo_para_revision";
  ALTER TABLE "inicio" DROP COLUMN "listo_para_revision";
  ALTER TABLE "_inicio_v" DROP COLUMN "version_listo_para_revision";`)
}
