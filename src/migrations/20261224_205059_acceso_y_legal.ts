import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { textosLegales } from '../seed/legal'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_registro_actividad_evento" AS ENUM('acceso', 'acceso-fallido', 'bloqueo', 'google-denegado', 'salida', 'dispositivo-nuevo', 'publicar', 'despublicar', 'papelera', 'borrar', 'usuario-alta', 'usuario-baja', 'rol-cambiado', 'cuenta-activada', 'cuenta-desactivada', 'google-vinculado', 'google-desvinculado');
  CREATE TYPE "public"."enum_registro_actividad_metodo" AS ENUM('contrasena', 'google');
  CREATE TABLE "registro_actividad" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento" "enum_registro_actividad_evento" NOT NULL,
  	"persona" varchar,
  	"usuario_id" integer,
  	"detalle" varchar,
  	"metodo" "enum_registro_actividad_metodo",
  	"ip" varchar,
  	"navegador" varchar,
  	"sistema" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "dispositivos" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"usuario_id" integer,
  	"huella" varchar NOT NULL,
  	"navegador" varchar,
  	"sistema" varchar,
  	"ultimo_acceso" timestamp(3) with time zone NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "estado_tareas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"resumen_hasta" timestamp(3) with time zone,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  ALTER TABLE "users" ADD COLUMN "activo" boolean DEFAULT true;
  ALTER TABLE "users" ADD COLUMN "google_sub" varchar;
  ALTER TABLE "users" ADD COLUMN "google_vinculado_el" timestamp(3) with time zone;
  ALTER TABLE "configuracion_locales" ADD COLUMN "terminos_uso" jsonb;
  ALTER TABLE "configuracion_locales" ADD COLUMN "servicios_terceros" jsonb;
  ALTER TABLE "configuracion_locales" ADD COLUMN "cookies" jsonb;
  ALTER TABLE "registro_actividad" ADD CONSTRAINT "registro_actividad_usuario_id_users_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "dispositivos" ADD CONSTRAINT "dispositivos_usuario_id_users_id_fk" FOREIGN KEY ("usuario_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  CREATE INDEX "registro_actividad_evento_idx" ON "registro_actividad" USING btree ("evento");
  CREATE INDEX "registro_actividad_usuario_idx" ON "registro_actividad" USING btree ("usuario_id");
  CREATE INDEX "registro_actividad_updated_at_idx" ON "registro_actividad" USING btree ("updated_at");
  CREATE INDEX "registro_actividad_created_at_idx" ON "registro_actividad" USING btree ("created_at");
  CREATE INDEX "dispositivos_usuario_idx" ON "dispositivos" USING btree ("usuario_id");
  CREATE INDEX "dispositivos_huella_idx" ON "dispositivos" USING btree ("huella");
  CREATE INDEX "dispositivos_updated_at_idx" ON "dispositivos" USING btree ("updated_at");
  CREATE INDEX "dispositivos_created_at_idx" ON "dispositivos" USING btree ("created_at");
  CREATE UNIQUE INDEX "users_google_sub_idx" ON "users" USING btree ("google_sub");`)

  // Datos: textos legales iniciales, solo donde todavía están vacíos. Como en la migración de
  // formularios, no se crea la configuración si no existe (el contenido de ejemplo la necesita así).
  for (const idioma of ['es', 'en'] as const) {
    const t = textosLegales[idioma]
    const [terminos, terceros, cookies] = [t.terminosUso, t.serviciosTerceros, t.cookies].map((v) => JSON.stringify(v))
    await db.execute(sql`
      INSERT INTO "configuracion_locales" ("_locale", "_parent_id", "terminos_uso", "servicios_terceros", "cookies")
      SELECT ${idioma}::"public"."_locales", c."id", ${terminos}::jsonb, ${terceros}::jsonb, ${cookies}::jsonb FROM "configuracion" c
      ON CONFLICT ("_locale", "_parent_id") DO UPDATE SET
        "terminos_uso" = COALESCE("configuracion_locales"."terminos_uso", EXCLUDED."terminos_uso"),
        "servicios_terceros" = COALESCE("configuracion_locales"."servicios_terceros", EXCLUDED."servicios_terceros"),
        "cookies" = COALESCE("configuracion_locales"."cookies", EXCLUDED."cookies");`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "registro_actividad" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "dispositivos" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "estado_tareas" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "registro_actividad" CASCADE;
  DROP TABLE "dispositivos" CASCADE;
  DROP TABLE "estado_tareas" CASCADE;
  DROP INDEX "users_google_sub_idx";
  ALTER TABLE "users" DROP COLUMN "activo";
  ALTER TABLE "users" DROP COLUMN "google_sub";
  ALTER TABLE "users" DROP COLUMN "google_vinculado_el";
  ALTER TABLE "configuracion_locales" DROP COLUMN "terminos_uso";
  ALTER TABLE "configuracion_locales" DROP COLUMN "servicios_terceros";
  ALTER TABLE "configuracion_locales" DROP COLUMN "cookies";
  DROP TYPE "public"."enum_registro_actividad_evento";
  DROP TYPE "public"."enum_registro_actividad_metodo";`)
}
