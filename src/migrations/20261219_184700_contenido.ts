import { MigrateUpArgs, MigrateDownArgs, sql } from '@payloadcms/db-postgres'

export async function up({ db, payload, req }: MigrateUpArgs): Promise<void> {
  await db.execute(sql`
   CREATE TYPE "public"."enum_areas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__areas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__areas_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_actividades_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actividades_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__actividades_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_patrocinadores_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__patrocinadores_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__patrocinadores_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_temporadas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__temporadas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__temporadas_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_robots_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__robots_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__robots_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_herramientas_estado" AS ENUM('en-desarrollo', 'disponible');
  CREATE TYPE "public"."enum_herramientas_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__herramientas_v_version_estado" AS ENUM('en-desarrollo', 'disponible');
  CREATE TYPE "public"."enum__herramientas_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__herramientas_v_published_locale" AS ENUM('es', 'en');
  CREATE TYPE "public"."enum_inicio_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__inicio_v_version_status" AS ENUM('draft', 'published');
  CREATE TYPE "public"."enum__inicio_v_published_locale" AS ENUM('es', 'en');
  CREATE TABLE "media" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"aparecen_personas" boolean DEFAULT false,
  	"autorizacion_confirmada" boolean DEFAULT false,
  	"subido_por_id" integer,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"url" varchar,
  	"thumbnail_u_r_l" varchar,
  	"filename" varchar,
  	"mime_type" varchar,
  	"filesize" numeric,
  	"width" numeric,
  	"height" numeric,
  	"focal_x" numeric,
  	"focal_y" numeric,
  	"sizes_thumbnail_url" varchar,
  	"sizes_thumbnail_width" numeric,
  	"sizes_thumbnail_height" numeric,
  	"sizes_thumbnail_mime_type" varchar,
  	"sizes_thumbnail_filesize" numeric,
  	"sizes_thumbnail_filename" varchar,
  	"sizes_card_url" varchar,
  	"sizes_card_width" numeric,
  	"sizes_card_height" numeric,
  	"sizes_card_mime_type" varchar,
  	"sizes_card_filesize" numeric,
  	"sizes_card_filename" varchar,
  	"sizes_large_url" varchar,
  	"sizes_large_width" numeric,
  	"sizes_large_height" numeric,
  	"sizes_large_mime_type" varchar,
  	"sizes_large_filesize" numeric,
  	"sizes_large_filename" varchar
  );
  
  CREATE TABLE "media_locales" (
  	"alt" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "divisiones" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"orden" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "divisiones_locales" (
  	"nombre" varchar NOT NULL,
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "areas_actividades_que_realiza" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "areas_actividades_que_realiza_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "areas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"division_id" integer,
  	"portada_id" integer,
  	"slug" varchar,
  	"orden" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_areas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "areas_locales" (
  	"nombre" varchar,
  	"resumen" varchar,
  	"descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "areas_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_areas_v_version_actividades_que_realiza" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_areas_v_version_actividades_que_realiza_locales" (
  	"texto" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_areas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_division_id" integer,
  	"version_portada_id" integer,
  	"version_slug" varchar,
  	"version_orden" numeric DEFAULT 100,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__areas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__areas_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_areas_v_locales" (
  	"version_nombre" varchar,
  	"version_resumen" varchar,
  	"version_descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_areas_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "actividades" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"fecha_inicio" timestamp(3) with time zone,
  	"fecha_fin" timestamp(3) with time zone,
  	"mapa_u_r_l" varchar,
  	"portada_id" integer,
  	"slug" varchar,
  	"destacada" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_actividades_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "actividades_locales" (
  	"titulo" varchar,
  	"resumen" varchar,
  	"lugar" varchar,
  	"costo" varchar,
  	"descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "actividades_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_actividades_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_fecha_inicio" timestamp(3) with time zone,
  	"version_fecha_fin" timestamp(3) with time zone,
  	"version_mapa_u_r_l" varchar,
  	"version_portada_id" integer,
  	"version_slug" varchar,
  	"version_destacada" boolean DEFAULT false,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__actividades_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__actividades_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_actividades_v_locales" (
  	"version_titulo" varchar,
  	"version_resumen" varchar,
  	"version_lugar" varchar,
  	"version_costo" varchar,
  	"version_descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_actividades_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "niveles_patrocinio_beneficios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "niveles_patrocinio_beneficios_locales" (
  	"texto" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "niveles_patrocinio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"orden" numeric DEFAULT 100,
  	"color" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL
  );
  
  CREATE TABLE "niveles_patrocinio_locales" (
  	"nombre" varchar NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "patrocinadores" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"nivel_id" integer,
  	"logo_id" integer,
  	"sitio_web" varchar,
  	"facebook" varchar,
  	"instagram" varchar,
  	"telefono" varchar,
  	"destacado" boolean DEFAULT false,
  	"orden" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_patrocinadores_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "patrocinadores_locales" (
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_patrocinadores_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nombre" varchar,
  	"version_nivel_id" integer,
  	"version_logo_id" integer,
  	"version_sitio_web" varchar,
  	"version_facebook" varchar,
  	"version_instagram" varchar,
  	"version_telefono" varchar,
  	"version_destacado" boolean DEFAULT false,
  	"version_orden" numeric DEFAULT 100,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__patrocinadores_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__patrocinadores_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_patrocinadores_v_locales" (
  	"version_descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "temporadas_resultados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"evento" varchar
  );
  
  CREATE TABLE "temporadas_resultados_locales" (
  	"resultado" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "temporadas_premios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"evento" varchar
  );
  
  CREATE TABLE "temporadas_premios_locales" (
  	"nombre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "temporadas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"titulo" varchar,
  	"anio" numeric,
  	"nombre_juego" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_temporadas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "temporadas_locales" (
  	"resumen" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_temporadas_v_version_resultados" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_temporadas_v_version_resultados_locales" (
  	"resultado" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_temporadas_v_version_premios" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"evento" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_temporadas_v_version_premios_locales" (
  	"nombre" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_temporadas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_titulo" varchar,
  	"version_anio" numeric,
  	"version_nombre_juego" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__temporadas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__temporadas_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_temporadas_v_locales" (
  	"version_resumen" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "robots_especificaciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL
  );
  
  CREATE TABLE "robots_especificaciones_locales" (
  	"etiqueta" varchar,
  	"valor" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "robots" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre" varchar,
  	"temporada_id" integer,
  	"video_u_r_l" varchar,
  	"portada_id" integer,
  	"slug" varchar,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_robots_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "robots_locales" (
  	"descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "robots_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "_robots_v_version_especificaciones" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_robots_v_version_especificaciones_locales" (
  	"etiqueta" varchar,
  	"valor" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_robots_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_nombre" varchar,
  	"version_temporada_id" integer,
  	"version_video_u_r_l" varchar,
  	"version_portada_id" integer,
  	"version_slug" varchar,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__robots_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__robots_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_robots_v_locales" (
  	"version_descripcion" jsonb,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_robots_v_rels" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"order" integer,
  	"parent_id" integer NOT NULL,
  	"path" varchar NOT NULL,
  	"media_id" integer
  );
  
  CREATE TABLE "herramientas" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"url" varchar,
  	"estado" "enum_herramientas_estado" DEFAULT 'en-desarrollo',
  	"orden" numeric DEFAULT 100,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"deleted_at" timestamp(3) with time zone,
  	"_status" "enum_herramientas_status" DEFAULT 'draft'
  );
  
  CREATE TABLE "herramientas_locales" (
  	"nombre" varchar,
  	"descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_herramientas_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"parent_id" integer,
  	"version_url" varchar,
  	"version_estado" "enum__herramientas_v_version_estado" DEFAULT 'en-desarrollo',
  	"version_orden" numeric DEFAULT 100,
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"version_deleted_at" timestamp(3) with time zone,
  	"version__status" "enum__herramientas_v_version_status" DEFAULT 'draft',
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__herramientas_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_herramientas_v_locales" (
  	"version_nombre" varchar,
  	"version_descripcion" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "inicio_cifras" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" varchar PRIMARY KEY NOT NULL,
  	"valor" varchar
  );
  
  CREATE TABLE "inicio_cifras_locales" (
  	"etiqueta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" varchar NOT NULL
  );
  
  CREATE TABLE "inicio" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"hero_imagen_id" integer,
  	"hero_boton_u_r_l" varchar,
  	"mostrar_actividades_proximas" boolean DEFAULT true,
  	"mostrar_patrocinadores_destacados" boolean DEFAULT true,
  	"_status" "enum_inicio_status" DEFAULT 'draft',
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "inicio_locales" (
  	"hero_titulo" varchar,
  	"hero_texto" varchar,
  	"hero_boton_texto" varchar,
  	"quienes_somos" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_inicio_v_version_cifras" (
  	"_order" integer NOT NULL,
  	"_parent_id" integer NOT NULL,
  	"id" serial PRIMARY KEY NOT NULL,
  	"valor" varchar,
  	"_uuid" varchar
  );
  
  CREATE TABLE "_inicio_v_version_cifras_locales" (
  	"etiqueta" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "_inicio_v" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"version_hero_imagen_id" integer,
  	"version_hero_boton_u_r_l" varchar,
  	"version_mostrar_actividades_proximas" boolean DEFAULT true,
  	"version_mostrar_patrocinadores_destacados" boolean DEFAULT true,
  	"version__status" "enum__inicio_v_version_status" DEFAULT 'draft',
  	"version_updated_at" timestamp(3) with time zone,
  	"version_created_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"updated_at" timestamp(3) with time zone DEFAULT now() NOT NULL,
  	"snapshot" boolean,
  	"published_locale" "enum__inicio_v_published_locale",
  	"latest" boolean,
  	"autosave" boolean
  );
  
  CREATE TABLE "_inicio_v_locales" (
  	"version_hero_titulo" varchar,
  	"version_hero_texto" varchar,
  	"version_hero_boton_texto" varchar,
  	"version_quienes_somos" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  CREATE TABLE "configuracion" (
  	"id" serial PRIMARY KEY NOT NULL,
  	"nombre_equipo" varchar NOT NULL,
  	"numero_equipo" numeric NOT NULL,
  	"logo_id" integer,
  	"favicon_id" integer,
  	"color_primario" varchar DEFAULT '#FFC400',
  	"color_fondo" varchar DEFAULT '#FFFFFF',
  	"color_texto" varchar DEFAULT '#111111',
  	"email" varchar,
  	"direccion" varchar,
  	"mapa_u_r_l" varchar,
  	"redes_instagram" varchar,
  	"redes_facebook" varchar,
  	"redes_tiktok" varchar,
  	"redes_youtube" varchar,
  	"mostrar_herramientas" boolean DEFAULT false,
  	"updated_at" timestamp(3) with time zone,
  	"created_at" timestamp(3) with time zone
  );
  
  CREATE TABLE "configuracion_locales" (
  	"lema" varchar,
  	"id" serial PRIMARY KEY NOT NULL,
  	"_locale" "_locales" NOT NULL,
  	"_parent_id" integer NOT NULL
  );
  
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "media_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "divisiones_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "areas_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "actividades_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "niveles_patrocinio_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "patrocinadores_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "temporadas_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "robots_id" integer;
  ALTER TABLE "payload_locked_documents_rels" ADD COLUMN "herramientas_id" integer;
  ALTER TABLE "media" ADD CONSTRAINT "media_subido_por_id_users_id_fk" FOREIGN KEY ("subido_por_id") REFERENCES "public"."users"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "media_locales" ADD CONSTRAINT "media_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "divisiones_locales" ADD CONSTRAINT "divisiones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."divisiones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_actividades_que_realiza" ADD CONSTRAINT "areas_actividades_que_realiza_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_actividades_que_realiza_locales" ADD CONSTRAINT "areas_actividades_que_realiza_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas_actividades_que_realiza"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas" ADD CONSTRAINT "areas_division_id_divisiones_id_fk" FOREIGN KEY ("division_id") REFERENCES "public"."divisiones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "areas" ADD CONSTRAINT "areas_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "areas_locales" ADD CONSTRAINT "areas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_rels" ADD CONSTRAINT "areas_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "areas_rels" ADD CONSTRAINT "areas_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_version_actividades_que_realiza" ADD CONSTRAINT "_areas_v_version_actividades_que_realiza_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_version_actividades_que_realiza_locales" ADD CONSTRAINT "_areas_v_version_actividades_que_realiza_locales_parent_i_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v_version_actividades_que_realiza"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v" ADD CONSTRAINT "_areas_v_parent_id_areas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."areas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_areas_v" ADD CONSTRAINT "_areas_v_version_division_id_divisiones_id_fk" FOREIGN KEY ("version_division_id") REFERENCES "public"."divisiones"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_areas_v" ADD CONSTRAINT "_areas_v_version_portada_id_media_id_fk" FOREIGN KEY ("version_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_areas_v_locales" ADD CONSTRAINT "_areas_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_rels" ADD CONSTRAINT "_areas_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_areas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_areas_v_rels" ADD CONSTRAINT "_areas_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actividades" ADD CONSTRAINT "actividades_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "actividades_locales" ADD CONSTRAINT "actividades_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."actividades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actividades_rels" ADD CONSTRAINT "actividades_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actividades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "actividades_rels" ADD CONSTRAINT "actividades_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actividades_v" ADD CONSTRAINT "_actividades_v_parent_id_actividades_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."actividades"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actividades_v" ADD CONSTRAINT "_actividades_v_version_portada_id_media_id_fk" FOREIGN KEY ("version_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_actividades_v_locales" ADD CONSTRAINT "_actividades_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_actividades_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actividades_v_rels" ADD CONSTRAINT "_actividades_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_actividades_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_actividades_v_rels" ADD CONSTRAINT "_actividades_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "niveles_patrocinio_beneficios" ADD CONSTRAINT "niveles_patrocinio_beneficios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."niveles_patrocinio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "niveles_patrocinio_beneficios_locales" ADD CONSTRAINT "niveles_patrocinio_beneficios_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."niveles_patrocinio_beneficios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "niveles_patrocinio_locales" ADD CONSTRAINT "niveles_patrocinio_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."niveles_patrocinio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "patrocinadores" ADD CONSTRAINT "patrocinadores_nivel_id_niveles_patrocinio_id_fk" FOREIGN KEY ("nivel_id") REFERENCES "public"."niveles_patrocinio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "patrocinadores" ADD CONSTRAINT "patrocinadores_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "patrocinadores_locales" ADD CONSTRAINT "patrocinadores_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."patrocinadores"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_patrocinadores_v" ADD CONSTRAINT "_patrocinadores_v_parent_id_patrocinadores_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."patrocinadores"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_patrocinadores_v" ADD CONSTRAINT "_patrocinadores_v_version_nivel_id_niveles_patrocinio_id_fk" FOREIGN KEY ("version_nivel_id") REFERENCES "public"."niveles_patrocinio"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_patrocinadores_v" ADD CONSTRAINT "_patrocinadores_v_version_logo_id_media_id_fk" FOREIGN KEY ("version_logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_patrocinadores_v_locales" ADD CONSTRAINT "_patrocinadores_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_patrocinadores_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temporadas_resultados" ADD CONSTRAINT "temporadas_resultados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temporadas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temporadas_resultados_locales" ADD CONSTRAINT "temporadas_resultados_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temporadas_resultados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temporadas_premios" ADD CONSTRAINT "temporadas_premios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temporadas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temporadas_premios_locales" ADD CONSTRAINT "temporadas_premios_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temporadas_premios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "temporadas_locales" ADD CONSTRAINT "temporadas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."temporadas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temporadas_v_version_resultados" ADD CONSTRAINT "_temporadas_v_version_resultados_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temporadas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temporadas_v_version_resultados_locales" ADD CONSTRAINT "_temporadas_v_version_resultados_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temporadas_v_version_resultados"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temporadas_v_version_premios" ADD CONSTRAINT "_temporadas_v_version_premios_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temporadas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temporadas_v_version_premios_locales" ADD CONSTRAINT "_temporadas_v_version_premios_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temporadas_v_version_premios"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_temporadas_v" ADD CONSTRAINT "_temporadas_v_parent_id_temporadas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."temporadas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_temporadas_v_locales" ADD CONSTRAINT "_temporadas_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_temporadas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "robots_especificaciones" ADD CONSTRAINT "robots_especificaciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "robots_especificaciones_locales" ADD CONSTRAINT "robots_especificaciones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots_especificaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "robots" ADD CONSTRAINT "robots_temporada_id_temporadas_id_fk" FOREIGN KEY ("temporada_id") REFERENCES "public"."temporadas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "robots" ADD CONSTRAINT "robots_portada_id_media_id_fk" FOREIGN KEY ("portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "robots_locales" ADD CONSTRAINT "robots_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."robots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "robots_rels" ADD CONSTRAINT "robots_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."robots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "robots_rels" ADD CONSTRAINT "robots_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_robots_v_version_especificaciones" ADD CONSTRAINT "_robots_v_version_especificaciones_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_robots_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_robots_v_version_especificaciones_locales" ADD CONSTRAINT "_robots_v_version_especificaciones_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_robots_v_version_especificaciones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_robots_v" ADD CONSTRAINT "_robots_v_parent_id_robots_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."robots"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_robots_v" ADD CONSTRAINT "_robots_v_version_temporada_id_temporadas_id_fk" FOREIGN KEY ("version_temporada_id") REFERENCES "public"."temporadas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_robots_v" ADD CONSTRAINT "_robots_v_version_portada_id_media_id_fk" FOREIGN KEY ("version_portada_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_robots_v_locales" ADD CONSTRAINT "_robots_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_robots_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_robots_v_rels" ADD CONSTRAINT "_robots_v_rels_parent_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."_robots_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_robots_v_rels" ADD CONSTRAINT "_robots_v_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "herramientas_locales" ADD CONSTRAINT "herramientas_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."herramientas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_herramientas_v" ADD CONSTRAINT "_herramientas_v_parent_id_herramientas_id_fk" FOREIGN KEY ("parent_id") REFERENCES "public"."herramientas"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_herramientas_v_locales" ADD CONSTRAINT "_herramientas_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_herramientas_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_cifras" ADD CONSTRAINT "inicio_cifras_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio_cifras_locales" ADD CONSTRAINT "inicio_cifras_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio_cifras"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "inicio" ADD CONSTRAINT "inicio_hero_imagen_id_media_id_fk" FOREIGN KEY ("hero_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "inicio_locales" ADD CONSTRAINT "inicio_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."inicio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_cifras" ADD CONSTRAINT "_inicio_v_version_cifras_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v_version_cifras_locales" ADD CONSTRAINT "_inicio_v_version_cifras_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v_version_cifras"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "_inicio_v" ADD CONSTRAINT "_inicio_v_version_hero_imagen_id_media_id_fk" FOREIGN KEY ("version_hero_imagen_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "_inicio_v_locales" ADD CONSTRAINT "_inicio_v_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."_inicio_v"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "configuracion" ADD CONSTRAINT "configuracion_logo_id_media_id_fk" FOREIGN KEY ("logo_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "configuracion" ADD CONSTRAINT "configuracion_favicon_id_media_id_fk" FOREIGN KEY ("favicon_id") REFERENCES "public"."media"("id") ON DELETE set null ON UPDATE no action;
  ALTER TABLE "configuracion_locales" ADD CONSTRAINT "configuracion_locales_parent_id_fk" FOREIGN KEY ("_parent_id") REFERENCES "public"."configuracion"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "media_subido_por_idx" ON "media" USING btree ("subido_por_id");
  CREATE INDEX "media_updated_at_idx" ON "media" USING btree ("updated_at");
  CREATE INDEX "media_created_at_idx" ON "media" USING btree ("created_at");
  CREATE INDEX "media_deleted_at_idx" ON "media" USING btree ("deleted_at");
  CREATE UNIQUE INDEX "media_filename_idx" ON "media" USING btree ("filename");
  CREATE INDEX "media_sizes_thumbnail_sizes_thumbnail_filename_idx" ON "media" USING btree ("sizes_thumbnail_filename");
  CREATE INDEX "media_sizes_card_sizes_card_filename_idx" ON "media" USING btree ("sizes_card_filename");
  CREATE INDEX "media_sizes_large_sizes_large_filename_idx" ON "media" USING btree ("sizes_large_filename");
  CREATE UNIQUE INDEX "media_locales_locale_parent_id_unique" ON "media_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "media_locales_parent_id_idx" ON "media_locales" USING btree ("_parent_id");
  CREATE INDEX "divisiones_updated_at_idx" ON "divisiones" USING btree ("updated_at");
  CREATE INDEX "divisiones_created_at_idx" ON "divisiones" USING btree ("created_at");
  CREATE UNIQUE INDEX "divisiones_locales_locale_parent_id_unique" ON "divisiones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "divisiones_locales_parent_id_idx" ON "divisiones_locales" USING btree ("_parent_id");
  CREATE INDEX "areas_actividades_que_realiza_order_idx" ON "areas_actividades_que_realiza" USING btree ("_order");
  CREATE INDEX "areas_actividades_que_realiza_parent_id_idx" ON "areas_actividades_que_realiza" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "areas_actividades_que_realiza_locales_locale_parent_id_uniqu" ON "areas_actividades_que_realiza_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "areas_actividades_que_realiza_locales_parent_id_idx" ON "areas_actividades_que_realiza_locales" USING btree ("_parent_id");
  CREATE INDEX "areas_division_idx" ON "areas" USING btree ("division_id");
  CREATE INDEX "areas_portada_idx" ON "areas" USING btree ("portada_id");
  CREATE UNIQUE INDEX "areas_slug_idx" ON "areas" USING btree ("slug");
  CREATE INDEX "areas_updated_at_idx" ON "areas" USING btree ("updated_at");
  CREATE INDEX "areas_created_at_idx" ON "areas" USING btree ("created_at");
  CREATE INDEX "areas_deleted_at_idx" ON "areas" USING btree ("deleted_at");
  CREATE INDEX "areas__status_idx" ON "areas" USING btree ("_status");
  CREATE UNIQUE INDEX "areas_locales_locale_parent_id_unique" ON "areas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "areas_locales_parent_id_idx" ON "areas_locales" USING btree ("_parent_id");
  CREATE INDEX "areas_rels_order_idx" ON "areas_rels" USING btree ("order");
  CREATE INDEX "areas_rels_parent_idx" ON "areas_rels" USING btree ("parent_id");
  CREATE INDEX "areas_rels_path_idx" ON "areas_rels" USING btree ("path");
  CREATE INDEX "areas_rels_media_id_idx" ON "areas_rels" USING btree ("media_id");
  CREATE INDEX "_areas_v_version_actividades_que_realiza_order_idx" ON "_areas_v_version_actividades_que_realiza" USING btree ("_order");
  CREATE INDEX "_areas_v_version_actividades_que_realiza_parent_id_idx" ON "_areas_v_version_actividades_que_realiza" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_areas_v_version_actividades_que_realiza_locales_locale_pare" ON "_areas_v_version_actividades_que_realiza_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_areas_v_version_actividades_que_realiza_locales_parent__idx" ON "_areas_v_version_actividades_que_realiza_locales" USING btree ("_parent_id");
  CREATE INDEX "_areas_v_parent_idx" ON "_areas_v" USING btree ("parent_id");
  CREATE INDEX "_areas_v_version_version_division_idx" ON "_areas_v" USING btree ("version_division_id");
  CREATE INDEX "_areas_v_version_version_portada_idx" ON "_areas_v" USING btree ("version_portada_id");
  CREATE INDEX "_areas_v_version_version_slug_idx" ON "_areas_v" USING btree ("version_slug");
  CREATE INDEX "_areas_v_version_version_updated_at_idx" ON "_areas_v" USING btree ("version_updated_at");
  CREATE INDEX "_areas_v_version_version_created_at_idx" ON "_areas_v" USING btree ("version_created_at");
  CREATE INDEX "_areas_v_version_version_deleted_at_idx" ON "_areas_v" USING btree ("version_deleted_at");
  CREATE INDEX "_areas_v_version_version__status_idx" ON "_areas_v" USING btree ("version__status");
  CREATE INDEX "_areas_v_created_at_idx" ON "_areas_v" USING btree ("created_at");
  CREATE INDEX "_areas_v_updated_at_idx" ON "_areas_v" USING btree ("updated_at");
  CREATE INDEX "_areas_v_snapshot_idx" ON "_areas_v" USING btree ("snapshot");
  CREATE INDEX "_areas_v_published_locale_idx" ON "_areas_v" USING btree ("published_locale");
  CREATE INDEX "_areas_v_latest_idx" ON "_areas_v" USING btree ("latest");
  CREATE INDEX "_areas_v_autosave_idx" ON "_areas_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_areas_v_locales_locale_parent_id_unique" ON "_areas_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_areas_v_locales_parent_id_idx" ON "_areas_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_areas_v_rels_order_idx" ON "_areas_v_rels" USING btree ("order");
  CREATE INDEX "_areas_v_rels_parent_idx" ON "_areas_v_rels" USING btree ("parent_id");
  CREATE INDEX "_areas_v_rels_path_idx" ON "_areas_v_rels" USING btree ("path");
  CREATE INDEX "_areas_v_rels_media_id_idx" ON "_areas_v_rels" USING btree ("media_id");
  CREATE INDEX "actividades_portada_idx" ON "actividades" USING btree ("portada_id");
  CREATE UNIQUE INDEX "actividades_slug_idx" ON "actividades" USING btree ("slug");
  CREATE INDEX "actividades_updated_at_idx" ON "actividades" USING btree ("updated_at");
  CREATE INDEX "actividades_created_at_idx" ON "actividades" USING btree ("created_at");
  CREATE INDEX "actividades_deleted_at_idx" ON "actividades" USING btree ("deleted_at");
  CREATE INDEX "actividades__status_idx" ON "actividades" USING btree ("_status");
  CREATE UNIQUE INDEX "actividades_locales_locale_parent_id_unique" ON "actividades_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "actividades_locales_parent_id_idx" ON "actividades_locales" USING btree ("_parent_id");
  CREATE INDEX "actividades_rels_order_idx" ON "actividades_rels" USING btree ("order");
  CREATE INDEX "actividades_rels_parent_idx" ON "actividades_rels" USING btree ("parent_id");
  CREATE INDEX "actividades_rels_path_idx" ON "actividades_rels" USING btree ("path");
  CREATE INDEX "actividades_rels_media_id_idx" ON "actividades_rels" USING btree ("media_id");
  CREATE INDEX "_actividades_v_parent_idx" ON "_actividades_v" USING btree ("parent_id");
  CREATE INDEX "_actividades_v_version_version_portada_idx" ON "_actividades_v" USING btree ("version_portada_id");
  CREATE INDEX "_actividades_v_version_version_slug_idx" ON "_actividades_v" USING btree ("version_slug");
  CREATE INDEX "_actividades_v_version_version_updated_at_idx" ON "_actividades_v" USING btree ("version_updated_at");
  CREATE INDEX "_actividades_v_version_version_created_at_idx" ON "_actividades_v" USING btree ("version_created_at");
  CREATE INDEX "_actividades_v_version_version_deleted_at_idx" ON "_actividades_v" USING btree ("version_deleted_at");
  CREATE INDEX "_actividades_v_version_version__status_idx" ON "_actividades_v" USING btree ("version__status");
  CREATE INDEX "_actividades_v_created_at_idx" ON "_actividades_v" USING btree ("created_at");
  CREATE INDEX "_actividades_v_updated_at_idx" ON "_actividades_v" USING btree ("updated_at");
  CREATE INDEX "_actividades_v_snapshot_idx" ON "_actividades_v" USING btree ("snapshot");
  CREATE INDEX "_actividades_v_published_locale_idx" ON "_actividades_v" USING btree ("published_locale");
  CREATE INDEX "_actividades_v_latest_idx" ON "_actividades_v" USING btree ("latest");
  CREATE INDEX "_actividades_v_autosave_idx" ON "_actividades_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_actividades_v_locales_locale_parent_id_unique" ON "_actividades_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_actividades_v_locales_parent_id_idx" ON "_actividades_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_actividades_v_rels_order_idx" ON "_actividades_v_rels" USING btree ("order");
  CREATE INDEX "_actividades_v_rels_parent_idx" ON "_actividades_v_rels" USING btree ("parent_id");
  CREATE INDEX "_actividades_v_rels_path_idx" ON "_actividades_v_rels" USING btree ("path");
  CREATE INDEX "_actividades_v_rels_media_id_idx" ON "_actividades_v_rels" USING btree ("media_id");
  CREATE INDEX "niveles_patrocinio_beneficios_order_idx" ON "niveles_patrocinio_beneficios" USING btree ("_order");
  CREATE INDEX "niveles_patrocinio_beneficios_parent_id_idx" ON "niveles_patrocinio_beneficios" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "niveles_patrocinio_beneficios_locales_locale_parent_id_uniqu" ON "niveles_patrocinio_beneficios_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "niveles_patrocinio_beneficios_locales_parent_id_idx" ON "niveles_patrocinio_beneficios_locales" USING btree ("_parent_id");
  CREATE INDEX "niveles_patrocinio_updated_at_idx" ON "niveles_patrocinio" USING btree ("updated_at");
  CREATE INDEX "niveles_patrocinio_created_at_idx" ON "niveles_patrocinio" USING btree ("created_at");
  CREATE UNIQUE INDEX "niveles_patrocinio_locales_locale_parent_id_unique" ON "niveles_patrocinio_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "niveles_patrocinio_locales_parent_id_idx" ON "niveles_patrocinio_locales" USING btree ("_parent_id");
  CREATE INDEX "patrocinadores_nivel_idx" ON "patrocinadores" USING btree ("nivel_id");
  CREATE INDEX "patrocinadores_logo_idx" ON "patrocinadores" USING btree ("logo_id");
  CREATE INDEX "patrocinadores_updated_at_idx" ON "patrocinadores" USING btree ("updated_at");
  CREATE INDEX "patrocinadores_created_at_idx" ON "patrocinadores" USING btree ("created_at");
  CREATE INDEX "patrocinadores_deleted_at_idx" ON "patrocinadores" USING btree ("deleted_at");
  CREATE INDEX "patrocinadores__status_idx" ON "patrocinadores" USING btree ("_status");
  CREATE UNIQUE INDEX "patrocinadores_locales_locale_parent_id_unique" ON "patrocinadores_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "patrocinadores_locales_parent_id_idx" ON "patrocinadores_locales" USING btree ("_parent_id");
  CREATE INDEX "_patrocinadores_v_parent_idx" ON "_patrocinadores_v" USING btree ("parent_id");
  CREATE INDEX "_patrocinadores_v_version_version_nivel_idx" ON "_patrocinadores_v" USING btree ("version_nivel_id");
  CREATE INDEX "_patrocinadores_v_version_version_logo_idx" ON "_patrocinadores_v" USING btree ("version_logo_id");
  CREATE INDEX "_patrocinadores_v_version_version_updated_at_idx" ON "_patrocinadores_v" USING btree ("version_updated_at");
  CREATE INDEX "_patrocinadores_v_version_version_created_at_idx" ON "_patrocinadores_v" USING btree ("version_created_at");
  CREATE INDEX "_patrocinadores_v_version_version_deleted_at_idx" ON "_patrocinadores_v" USING btree ("version_deleted_at");
  CREATE INDEX "_patrocinadores_v_version_version__status_idx" ON "_patrocinadores_v" USING btree ("version__status");
  CREATE INDEX "_patrocinadores_v_created_at_idx" ON "_patrocinadores_v" USING btree ("created_at");
  CREATE INDEX "_patrocinadores_v_updated_at_idx" ON "_patrocinadores_v" USING btree ("updated_at");
  CREATE INDEX "_patrocinadores_v_snapshot_idx" ON "_patrocinadores_v" USING btree ("snapshot");
  CREATE INDEX "_patrocinadores_v_published_locale_idx" ON "_patrocinadores_v" USING btree ("published_locale");
  CREATE INDEX "_patrocinadores_v_latest_idx" ON "_patrocinadores_v" USING btree ("latest");
  CREATE INDEX "_patrocinadores_v_autosave_idx" ON "_patrocinadores_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_patrocinadores_v_locales_locale_parent_id_unique" ON "_patrocinadores_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_patrocinadores_v_locales_parent_id_idx" ON "_patrocinadores_v_locales" USING btree ("_parent_id");
  CREATE INDEX "temporadas_resultados_order_idx" ON "temporadas_resultados" USING btree ("_order");
  CREATE INDEX "temporadas_resultados_parent_id_idx" ON "temporadas_resultados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "temporadas_resultados_locales_locale_parent_id_unique" ON "temporadas_resultados_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "temporadas_resultados_locales_parent_id_idx" ON "temporadas_resultados_locales" USING btree ("_parent_id");
  CREATE INDEX "temporadas_premios_order_idx" ON "temporadas_premios" USING btree ("_order");
  CREATE INDEX "temporadas_premios_parent_id_idx" ON "temporadas_premios" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "temporadas_premios_locales_locale_parent_id_unique" ON "temporadas_premios_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "temporadas_premios_locales_parent_id_idx" ON "temporadas_premios_locales" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "temporadas_anio_idx" ON "temporadas" USING btree ("anio");
  CREATE INDEX "temporadas_updated_at_idx" ON "temporadas" USING btree ("updated_at");
  CREATE INDEX "temporadas_created_at_idx" ON "temporadas" USING btree ("created_at");
  CREATE INDEX "temporadas_deleted_at_idx" ON "temporadas" USING btree ("deleted_at");
  CREATE INDEX "temporadas__status_idx" ON "temporadas" USING btree ("_status");
  CREATE UNIQUE INDEX "temporadas_locales_locale_parent_id_unique" ON "temporadas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "temporadas_locales_parent_id_idx" ON "temporadas_locales" USING btree ("_parent_id");
  CREATE INDEX "_temporadas_v_version_resultados_order_idx" ON "_temporadas_v_version_resultados" USING btree ("_order");
  CREATE INDEX "_temporadas_v_version_resultados_parent_id_idx" ON "_temporadas_v_version_resultados" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_temporadas_v_version_resultados_locales_locale_parent_id_un" ON "_temporadas_v_version_resultados_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_temporadas_v_version_resultados_locales_parent_id_idx" ON "_temporadas_v_version_resultados_locales" USING btree ("_parent_id");
  CREATE INDEX "_temporadas_v_version_premios_order_idx" ON "_temporadas_v_version_premios" USING btree ("_order");
  CREATE INDEX "_temporadas_v_version_premios_parent_id_idx" ON "_temporadas_v_version_premios" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_temporadas_v_version_premios_locales_locale_parent_id_uniqu" ON "_temporadas_v_version_premios_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_temporadas_v_version_premios_locales_parent_id_idx" ON "_temporadas_v_version_premios_locales" USING btree ("_parent_id");
  CREATE INDEX "_temporadas_v_parent_idx" ON "_temporadas_v" USING btree ("parent_id");
  CREATE INDEX "_temporadas_v_version_version_anio_idx" ON "_temporadas_v" USING btree ("version_anio");
  CREATE INDEX "_temporadas_v_version_version_updated_at_idx" ON "_temporadas_v" USING btree ("version_updated_at");
  CREATE INDEX "_temporadas_v_version_version_created_at_idx" ON "_temporadas_v" USING btree ("version_created_at");
  CREATE INDEX "_temporadas_v_version_version_deleted_at_idx" ON "_temporadas_v" USING btree ("version_deleted_at");
  CREATE INDEX "_temporadas_v_version_version__status_idx" ON "_temporadas_v" USING btree ("version__status");
  CREATE INDEX "_temporadas_v_created_at_idx" ON "_temporadas_v" USING btree ("created_at");
  CREATE INDEX "_temporadas_v_updated_at_idx" ON "_temporadas_v" USING btree ("updated_at");
  CREATE INDEX "_temporadas_v_snapshot_idx" ON "_temporadas_v" USING btree ("snapshot");
  CREATE INDEX "_temporadas_v_published_locale_idx" ON "_temporadas_v" USING btree ("published_locale");
  CREATE INDEX "_temporadas_v_latest_idx" ON "_temporadas_v" USING btree ("latest");
  CREATE INDEX "_temporadas_v_autosave_idx" ON "_temporadas_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_temporadas_v_locales_locale_parent_id_unique" ON "_temporadas_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_temporadas_v_locales_parent_id_idx" ON "_temporadas_v_locales" USING btree ("_parent_id");
  CREATE INDEX "robots_especificaciones_order_idx" ON "robots_especificaciones" USING btree ("_order");
  CREATE INDEX "robots_especificaciones_parent_id_idx" ON "robots_especificaciones" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "robots_especificaciones_locales_locale_parent_id_unique" ON "robots_especificaciones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "robots_especificaciones_locales_parent_id_idx" ON "robots_especificaciones_locales" USING btree ("_parent_id");
  CREATE INDEX "robots_temporada_idx" ON "robots" USING btree ("temporada_id");
  CREATE INDEX "robots_portada_idx" ON "robots" USING btree ("portada_id");
  CREATE UNIQUE INDEX "robots_slug_idx" ON "robots" USING btree ("slug");
  CREATE INDEX "robots_updated_at_idx" ON "robots" USING btree ("updated_at");
  CREATE INDEX "robots_created_at_idx" ON "robots" USING btree ("created_at");
  CREATE INDEX "robots_deleted_at_idx" ON "robots" USING btree ("deleted_at");
  CREATE INDEX "robots__status_idx" ON "robots" USING btree ("_status");
  CREATE UNIQUE INDEX "robots_locales_locale_parent_id_unique" ON "robots_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "robots_locales_parent_id_idx" ON "robots_locales" USING btree ("_parent_id");
  CREATE INDEX "robots_rels_order_idx" ON "robots_rels" USING btree ("order");
  CREATE INDEX "robots_rels_parent_idx" ON "robots_rels" USING btree ("parent_id");
  CREATE INDEX "robots_rels_path_idx" ON "robots_rels" USING btree ("path");
  CREATE INDEX "robots_rels_media_id_idx" ON "robots_rels" USING btree ("media_id");
  CREATE INDEX "_robots_v_version_especificaciones_order_idx" ON "_robots_v_version_especificaciones" USING btree ("_order");
  CREATE INDEX "_robots_v_version_especificaciones_parent_id_idx" ON "_robots_v_version_especificaciones" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_robots_v_version_especificaciones_locales_locale_parent_id_" ON "_robots_v_version_especificaciones_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_robots_v_version_especificaciones_locales_parent_id_idx" ON "_robots_v_version_especificaciones_locales" USING btree ("_parent_id");
  CREATE INDEX "_robots_v_parent_idx" ON "_robots_v" USING btree ("parent_id");
  CREATE INDEX "_robots_v_version_version_temporada_idx" ON "_robots_v" USING btree ("version_temporada_id");
  CREATE INDEX "_robots_v_version_version_portada_idx" ON "_robots_v" USING btree ("version_portada_id");
  CREATE INDEX "_robots_v_version_version_slug_idx" ON "_robots_v" USING btree ("version_slug");
  CREATE INDEX "_robots_v_version_version_updated_at_idx" ON "_robots_v" USING btree ("version_updated_at");
  CREATE INDEX "_robots_v_version_version_created_at_idx" ON "_robots_v" USING btree ("version_created_at");
  CREATE INDEX "_robots_v_version_version_deleted_at_idx" ON "_robots_v" USING btree ("version_deleted_at");
  CREATE INDEX "_robots_v_version_version__status_idx" ON "_robots_v" USING btree ("version__status");
  CREATE INDEX "_robots_v_created_at_idx" ON "_robots_v" USING btree ("created_at");
  CREATE INDEX "_robots_v_updated_at_idx" ON "_robots_v" USING btree ("updated_at");
  CREATE INDEX "_robots_v_snapshot_idx" ON "_robots_v" USING btree ("snapshot");
  CREATE INDEX "_robots_v_published_locale_idx" ON "_robots_v" USING btree ("published_locale");
  CREATE INDEX "_robots_v_latest_idx" ON "_robots_v" USING btree ("latest");
  CREATE INDEX "_robots_v_autosave_idx" ON "_robots_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_robots_v_locales_locale_parent_id_unique" ON "_robots_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_robots_v_locales_parent_id_idx" ON "_robots_v_locales" USING btree ("_parent_id");
  CREATE INDEX "_robots_v_rels_order_idx" ON "_robots_v_rels" USING btree ("order");
  CREATE INDEX "_robots_v_rels_parent_idx" ON "_robots_v_rels" USING btree ("parent_id");
  CREATE INDEX "_robots_v_rels_path_idx" ON "_robots_v_rels" USING btree ("path");
  CREATE INDEX "_robots_v_rels_media_id_idx" ON "_robots_v_rels" USING btree ("media_id");
  CREATE INDEX "herramientas_updated_at_idx" ON "herramientas" USING btree ("updated_at");
  CREATE INDEX "herramientas_created_at_idx" ON "herramientas" USING btree ("created_at");
  CREATE INDEX "herramientas_deleted_at_idx" ON "herramientas" USING btree ("deleted_at");
  CREATE INDEX "herramientas__status_idx" ON "herramientas" USING btree ("_status");
  CREATE UNIQUE INDEX "herramientas_locales_locale_parent_id_unique" ON "herramientas_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "herramientas_locales_parent_id_idx" ON "herramientas_locales" USING btree ("_parent_id");
  CREATE INDEX "_herramientas_v_parent_idx" ON "_herramientas_v" USING btree ("parent_id");
  CREATE INDEX "_herramientas_v_version_version_updated_at_idx" ON "_herramientas_v" USING btree ("version_updated_at");
  CREATE INDEX "_herramientas_v_version_version_created_at_idx" ON "_herramientas_v" USING btree ("version_created_at");
  CREATE INDEX "_herramientas_v_version_version_deleted_at_idx" ON "_herramientas_v" USING btree ("version_deleted_at");
  CREATE INDEX "_herramientas_v_version_version__status_idx" ON "_herramientas_v" USING btree ("version__status");
  CREATE INDEX "_herramientas_v_created_at_idx" ON "_herramientas_v" USING btree ("created_at");
  CREATE INDEX "_herramientas_v_updated_at_idx" ON "_herramientas_v" USING btree ("updated_at");
  CREATE INDEX "_herramientas_v_snapshot_idx" ON "_herramientas_v" USING btree ("snapshot");
  CREATE INDEX "_herramientas_v_published_locale_idx" ON "_herramientas_v" USING btree ("published_locale");
  CREATE INDEX "_herramientas_v_latest_idx" ON "_herramientas_v" USING btree ("latest");
  CREATE INDEX "_herramientas_v_autosave_idx" ON "_herramientas_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_herramientas_v_locales_locale_parent_id_unique" ON "_herramientas_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_herramientas_v_locales_parent_id_idx" ON "_herramientas_v_locales" USING btree ("_parent_id");
  CREATE INDEX "inicio_cifras_order_idx" ON "inicio_cifras" USING btree ("_order");
  CREATE INDEX "inicio_cifras_parent_id_idx" ON "inicio_cifras" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "inicio_cifras_locales_locale_parent_id_unique" ON "inicio_cifras_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "inicio_cifras_locales_parent_id_idx" ON "inicio_cifras_locales" USING btree ("_parent_id");
  CREATE INDEX "inicio_hero_imagen_idx" ON "inicio" USING btree ("hero_imagen_id");
  CREATE INDEX "inicio__status_idx" ON "inicio" USING btree ("_status");
  CREATE UNIQUE INDEX "inicio_locales_locale_parent_id_unique" ON "inicio_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "inicio_locales_parent_id_idx" ON "inicio_locales" USING btree ("_parent_id");
  CREATE INDEX "_inicio_v_version_cifras_order_idx" ON "_inicio_v_version_cifras" USING btree ("_order");
  CREATE INDEX "_inicio_v_version_cifras_parent_id_idx" ON "_inicio_v_version_cifras" USING btree ("_parent_id");
  CREATE UNIQUE INDEX "_inicio_v_version_cifras_locales_locale_parent_id_unique" ON "_inicio_v_version_cifras_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_inicio_v_version_cifras_locales_parent_id_idx" ON "_inicio_v_version_cifras_locales" USING btree ("_parent_id");
  CREATE INDEX "_inicio_v_version_version_hero_imagen_idx" ON "_inicio_v" USING btree ("version_hero_imagen_id");
  CREATE INDEX "_inicio_v_version_version__status_idx" ON "_inicio_v" USING btree ("version__status");
  CREATE INDEX "_inicio_v_created_at_idx" ON "_inicio_v" USING btree ("created_at");
  CREATE INDEX "_inicio_v_updated_at_idx" ON "_inicio_v" USING btree ("updated_at");
  CREATE INDEX "_inicio_v_snapshot_idx" ON "_inicio_v" USING btree ("snapshot");
  CREATE INDEX "_inicio_v_published_locale_idx" ON "_inicio_v" USING btree ("published_locale");
  CREATE INDEX "_inicio_v_latest_idx" ON "_inicio_v" USING btree ("latest");
  CREATE INDEX "_inicio_v_autosave_idx" ON "_inicio_v" USING btree ("autosave");
  CREATE UNIQUE INDEX "_inicio_v_locales_locale_parent_id_unique" ON "_inicio_v_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "_inicio_v_locales_parent_id_idx" ON "_inicio_v_locales" USING btree ("_parent_id");
  CREATE INDEX "configuracion_logo_idx" ON "configuracion" USING btree ("logo_id");
  CREATE INDEX "configuracion_favicon_idx" ON "configuracion" USING btree ("favicon_id");
  CREATE UNIQUE INDEX "configuracion_locales_locale_parent_id_unique" ON "configuracion_locales" USING btree ("_locale","_parent_id");
  CREATE INDEX "configuracion_locales_parent_id_idx" ON "configuracion_locales" USING btree ("_parent_id");
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_media_fk" FOREIGN KEY ("media_id") REFERENCES "public"."media"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_divisiones_fk" FOREIGN KEY ("divisiones_id") REFERENCES "public"."divisiones"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_areas_fk" FOREIGN KEY ("areas_id") REFERENCES "public"."areas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_actividades_fk" FOREIGN KEY ("actividades_id") REFERENCES "public"."actividades"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_niveles_patrocinio_fk" FOREIGN KEY ("niveles_patrocinio_id") REFERENCES "public"."niveles_patrocinio"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_patrocinadores_fk" FOREIGN KEY ("patrocinadores_id") REFERENCES "public"."patrocinadores"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_temporadas_fk" FOREIGN KEY ("temporadas_id") REFERENCES "public"."temporadas"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_robots_fk" FOREIGN KEY ("robots_id") REFERENCES "public"."robots"("id") ON DELETE cascade ON UPDATE no action;
  ALTER TABLE "payload_locked_documents_rels" ADD CONSTRAINT "payload_locked_documents_rels_herramientas_fk" FOREIGN KEY ("herramientas_id") REFERENCES "public"."herramientas"("id") ON DELETE cascade ON UPDATE no action;
  CREATE INDEX "payload_locked_documents_rels_media_id_idx" ON "payload_locked_documents_rels" USING btree ("media_id");
  CREATE INDEX "payload_locked_documents_rels_divisiones_id_idx" ON "payload_locked_documents_rels" USING btree ("divisiones_id");
  CREATE INDEX "payload_locked_documents_rels_areas_id_idx" ON "payload_locked_documents_rels" USING btree ("areas_id");
  CREATE INDEX "payload_locked_documents_rels_actividades_id_idx" ON "payload_locked_documents_rels" USING btree ("actividades_id");
  CREATE INDEX "payload_locked_documents_rels_niveles_patrocinio_id_idx" ON "payload_locked_documents_rels" USING btree ("niveles_patrocinio_id");
  CREATE INDEX "payload_locked_documents_rels_patrocinadores_id_idx" ON "payload_locked_documents_rels" USING btree ("patrocinadores_id");
  CREATE INDEX "payload_locked_documents_rels_temporadas_id_idx" ON "payload_locked_documents_rels" USING btree ("temporadas_id");
  CREATE INDEX "payload_locked_documents_rels_robots_id_idx" ON "payload_locked_documents_rels" USING btree ("robots_id");
  CREATE INDEX "payload_locked_documents_rels_herramientas_id_idx" ON "payload_locked_documents_rels" USING btree ("herramientas_id");`)
}

export async function down({ db, payload, req }: MigrateDownArgs): Promise<void> {
  await db.execute(sql`
   ALTER TABLE "media" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "media_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "divisiones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "divisiones_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas_actividades_que_realiza" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas_actividades_que_realiza_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "areas_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_areas_v_version_actividades_que_realiza" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_areas_v_version_actividades_que_realiza_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_areas_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_areas_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_areas_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "actividades" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "actividades_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "actividades_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_actividades_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_actividades_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_actividades_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "niveles_patrocinio_beneficios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "niveles_patrocinio_beneficios_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "niveles_patrocinio" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "niveles_patrocinio_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "patrocinadores" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "patrocinadores_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_patrocinadores_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_patrocinadores_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas_resultados" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas_resultados_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas_premios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas_premios_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "temporadas_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v_version_resultados" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v_version_resultados_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v_version_premios" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v_version_premios_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_temporadas_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "robots_especificaciones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "robots_especificaciones_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "robots" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "robots_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "robots_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_robots_v_version_especificaciones" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_robots_v_version_especificaciones_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_robots_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_robots_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_robots_v_rels" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "herramientas" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "herramientas_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_herramientas_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_herramientas_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inicio_cifras" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inicio_cifras_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inicio" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "inicio_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_inicio_v_version_cifras" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_inicio_v_version_cifras_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_inicio_v" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "_inicio_v_locales" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "configuracion" DISABLE ROW LEVEL SECURITY;
  ALTER TABLE "configuracion_locales" DISABLE ROW LEVEL SECURITY;
  DROP TABLE "media" CASCADE;
  DROP TABLE "media_locales" CASCADE;
  DROP TABLE "divisiones" CASCADE;
  DROP TABLE "divisiones_locales" CASCADE;
  DROP TABLE "areas_actividades_que_realiza" CASCADE;
  DROP TABLE "areas_actividades_que_realiza_locales" CASCADE;
  DROP TABLE "areas" CASCADE;
  DROP TABLE "areas_locales" CASCADE;
  DROP TABLE "areas_rels" CASCADE;
  DROP TABLE "_areas_v_version_actividades_que_realiza" CASCADE;
  DROP TABLE "_areas_v_version_actividades_que_realiza_locales" CASCADE;
  DROP TABLE "_areas_v" CASCADE;
  DROP TABLE "_areas_v_locales" CASCADE;
  DROP TABLE "_areas_v_rels" CASCADE;
  DROP TABLE "actividades" CASCADE;
  DROP TABLE "actividades_locales" CASCADE;
  DROP TABLE "actividades_rels" CASCADE;
  DROP TABLE "_actividades_v" CASCADE;
  DROP TABLE "_actividades_v_locales" CASCADE;
  DROP TABLE "_actividades_v_rels" CASCADE;
  DROP TABLE "niveles_patrocinio_beneficios" CASCADE;
  DROP TABLE "niveles_patrocinio_beneficios_locales" CASCADE;
  DROP TABLE "niveles_patrocinio" CASCADE;
  DROP TABLE "niveles_patrocinio_locales" CASCADE;
  DROP TABLE "patrocinadores" CASCADE;
  DROP TABLE "patrocinadores_locales" CASCADE;
  DROP TABLE "_patrocinadores_v" CASCADE;
  DROP TABLE "_patrocinadores_v_locales" CASCADE;
  DROP TABLE "temporadas_resultados" CASCADE;
  DROP TABLE "temporadas_resultados_locales" CASCADE;
  DROP TABLE "temporadas_premios" CASCADE;
  DROP TABLE "temporadas_premios_locales" CASCADE;
  DROP TABLE "temporadas" CASCADE;
  DROP TABLE "temporadas_locales" CASCADE;
  DROP TABLE "_temporadas_v_version_resultados" CASCADE;
  DROP TABLE "_temporadas_v_version_resultados_locales" CASCADE;
  DROP TABLE "_temporadas_v_version_premios" CASCADE;
  DROP TABLE "_temporadas_v_version_premios_locales" CASCADE;
  DROP TABLE "_temporadas_v" CASCADE;
  DROP TABLE "_temporadas_v_locales" CASCADE;
  DROP TABLE "robots_especificaciones" CASCADE;
  DROP TABLE "robots_especificaciones_locales" CASCADE;
  DROP TABLE "robots" CASCADE;
  DROP TABLE "robots_locales" CASCADE;
  DROP TABLE "robots_rels" CASCADE;
  DROP TABLE "_robots_v_version_especificaciones" CASCADE;
  DROP TABLE "_robots_v_version_especificaciones_locales" CASCADE;
  DROP TABLE "_robots_v" CASCADE;
  DROP TABLE "_robots_v_locales" CASCADE;
  DROP TABLE "_robots_v_rels" CASCADE;
  DROP TABLE "herramientas" CASCADE;
  DROP TABLE "herramientas_locales" CASCADE;
  DROP TABLE "_herramientas_v" CASCADE;
  DROP TABLE "_herramientas_v_locales" CASCADE;
  DROP TABLE "inicio_cifras" CASCADE;
  DROP TABLE "inicio_cifras_locales" CASCADE;
  DROP TABLE "inicio" CASCADE;
  DROP TABLE "inicio_locales" CASCADE;
  DROP TABLE "_inicio_v_version_cifras" CASCADE;
  DROP TABLE "_inicio_v_version_cifras_locales" CASCADE;
  DROP TABLE "_inicio_v" CASCADE;
  DROP TABLE "_inicio_v_locales" CASCADE;
  DROP TABLE "configuracion" CASCADE;
  DROP TABLE "configuracion_locales" CASCADE;
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_media_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_divisiones_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_areas_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_actividades_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_niveles_patrocinio_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_patrocinadores_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_temporadas_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_robots_fk";
  
  ALTER TABLE "payload_locked_documents_rels" DROP CONSTRAINT "payload_locked_documents_rels_herramientas_fk";
  
  DROP INDEX "payload_locked_documents_rels_media_id_idx";
  DROP INDEX "payload_locked_documents_rels_divisiones_id_idx";
  DROP INDEX "payload_locked_documents_rels_areas_id_idx";
  DROP INDEX "payload_locked_documents_rels_actividades_id_idx";
  DROP INDEX "payload_locked_documents_rels_niveles_patrocinio_id_idx";
  DROP INDEX "payload_locked_documents_rels_patrocinadores_id_idx";
  DROP INDEX "payload_locked_documents_rels_temporadas_id_idx";
  DROP INDEX "payload_locked_documents_rels_robots_id_idx";
  DROP INDEX "payload_locked_documents_rels_herramientas_id_idx";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "media_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "divisiones_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "areas_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "actividades_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "niveles_patrocinio_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "patrocinadores_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "temporadas_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "robots_id";
  ALTER TABLE "payload_locked_documents_rels" DROP COLUMN "herramientas_id";
  DROP TYPE "public"."enum_areas_status";
  DROP TYPE "public"."enum__areas_v_version_status";
  DROP TYPE "public"."enum__areas_v_published_locale";
  DROP TYPE "public"."enum_actividades_status";
  DROP TYPE "public"."enum__actividades_v_version_status";
  DROP TYPE "public"."enum__actividades_v_published_locale";
  DROP TYPE "public"."enum_patrocinadores_status";
  DROP TYPE "public"."enum__patrocinadores_v_version_status";
  DROP TYPE "public"."enum__patrocinadores_v_published_locale";
  DROP TYPE "public"."enum_temporadas_status";
  DROP TYPE "public"."enum__temporadas_v_version_status";
  DROP TYPE "public"."enum__temporadas_v_published_locale";
  DROP TYPE "public"."enum_robots_status";
  DROP TYPE "public"."enum__robots_v_version_status";
  DROP TYPE "public"."enum__robots_v_published_locale";
  DROP TYPE "public"."enum_herramientas_estado";
  DROP TYPE "public"."enum_herramientas_status";
  DROP TYPE "public"."enum__herramientas_v_version_estado";
  DROP TYPE "public"."enum__herramientas_v_version_status";
  DROP TYPE "public"."enum__herramientas_v_published_locale";
  DROP TYPE "public"."enum_inicio_status";
  DROP TYPE "public"."enum__inicio_v_version_status";
  DROP TYPE "public"."enum__inicio_v_published_locale";`)
}
