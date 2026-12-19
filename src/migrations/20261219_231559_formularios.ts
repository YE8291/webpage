import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

import { avisoPrivacidadEn, avisoPrivacidadEs } from '../seed/avisoPrivacidad'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_mensajes_estado" AS ENUM('nuevo', 'leido', 'atendido');
  CREATE TYPE "public"."enum_mensajes_tipo" AS ENUM('unete', 'patrocinio');
  CREATE TYPE "public"."enum_mensajes_idioma" AS ENUM('es', 'en');
  CREATE TABLE "mensajes" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"estado" "enum_mensajes_estado" DEFAULT 'nuevo' NOT NULL,
  	"notas" varchar,
  	"titulo" varchar,
  	"tipo" "enum_mensajes_tipo" NOT NULL,
  	"nombre" varchar NOT NULL,
  	"correo" varchar NOT NULL,
  	"organizacion" varchar,
  	"interes" varchar,
  	"mensaje" varchar NOT NULL,
  	"idioma" "enum_mensajes_idioma" NOT NULL,
  	"huella_envio" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "mensajes_id" integer;
  ALTER TABLE "configuracion_locales" ADD COLUMN "aviso_privacidad" jsonb;
  CREATE INDEX "mensajes_estado_idx" ON "mensajes" USING btree ("estado");
  CREATE INDEX "mensajes_tipo_idx" ON "mensajes" USING btree ("tipo");
  CREATE UNIQUE INDEX "mensajes_huella_envio_idx" ON "mensajes" USING btree ("huella_envio");
  CREATE INDEX "mensajes_updated_at_idx" ON "mensajes" USING btree ("updated_at");
  CREATE INDEX "mensajes_created_at_idx" ON "mensajes" USING btree ("created_at");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_mensajes_fk" FOREIGN KEY ("mensajes_id") REFERENCES "public"."mensajes"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_mensajes_id_idx" ON "payload_locked_documents_rels" USING btree ("mensajes_id");`)

  // Datos (sin tocar nada que el equipo ya haya escrito):
  // 1) Nuevo nombre del equipo, solo si todavía tiene exactamente el nombre anterior.
  await db.execute(sql`
    UPDATE "configuracion" SET "nombre_equipo" = 'Golden Yellow Experience'
    WHERE "nombre_equipo" = 'Yellow Experience';`)
  // 2) Texto inicial de prueba del aviso de privacidad, solo donde todavía está vacío. Si la
  //    configuración existe pero no tiene fila para un idioma, se crea esa fila (solo con el aviso).
  for (const [idioma, texto] of [
    ['es', avisoPrivacidadEs],
    ['en', avisoPrivacidadEn],
  ] as const) {
    await db.execute(sql`
      INSERT INTO "configuracion_locales" ("_locale", "_parent_id", "aviso_privacidad")
      SELECT ${idioma}::"public"."_locales", c."id", ${JSON.stringify(texto)}::jsonb FROM "configuracion" c
      ON CONFLICT ("_locale", "_parent_id") DO UPDATE
        SET "aviso_privacidad" = EXCLUDED."aviso_privacidad"
        WHERE "configuracion_locales"."aviso_privacidad" IS NULL;`)
  }
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  // Los datos de la migración (nombre del equipo y aviso de prueba) no se revierten: pueden haberse editado.
  await db.execute(sql`
   ALTER TABLE "mensajes" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "mensajes" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_mensajes_fk";
  
  DROP INDEX "payload_locked_documents_rels_mensajes_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "mensajes_id";
  ALTER TABLE "configuracion_locales" DROP COLUMN "aviso_privacidad";
  DROP TYPE "public"."enum_mensajes_estado";
  DROP TYPE "public"."enum_mensajes_tipo";
  DROP TYPE "public"."enum_mensajes_idioma";`)
}
