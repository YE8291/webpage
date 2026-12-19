# Yellow Experience 8291 — Sitio web

Sitio web público y bilingüe (español por defecto, inglés opcional) del equipo FRC Yellow Experience 8291, de Torreón, Coahuila, con un panel de administración pensado para personas que no programan.

Pila tecnológica: Next.js 16 + Payload CMS 3 + PostgreSQL, TypeScript y pnpm.

> **Estado: fase 1.** Solo existen la base del proyecto, la conexión a la base de datos y los usuarios con roles. La página pública es provisional ("sitio en construcción"). Patrocinadores, actividades, áreas y demás secciones llegan en fases posteriores.
>
> La rama `master` conserva el sitio anterior; esta rama (`golden`) es la reconstrucción.

## Requisitos

- Node.js 24 (ver `.nvmrc`; el motor exigido por Payload es `^22.23.5 || ^24.22.3 || >=26.13.1`).
- pnpm 12 (`packageManager` en `package.json`).
- Docker con Docker Compose, para la base de datos de desarrollo (o un PostgreSQL propio).
- OpenSSL, para generar el secreto.

## Puesta en marcha local

1. Copia el archivo de entorno:

   ```bash
   cp .env.example .env
   ```

2. Genera un secreto y colócalo en `PAYLOAD_SECRET` dentro de `.env`:

   ```bash
   openssl rand -hex 32
   ```

3. Cambia también la contraseña en `POSTGRES_PASSWORD` y en `DATABASE_URL` (deben coincidir).

4. Inicia la base de datos (PostgreSQL 17, publicada solo en `127.0.0.1:5433`):

   ```bash
   docker compose up -d
   docker compose ps   # espera a que el estado sea "healthy"
   ```

5. Instala las dependencias:

   ```bash
   pnpm install
   ```

6. Aplica las migraciones a la base de datos:

   ```bash
   pnpm migrate
   ```

7. Arranca el servidor de desarrollo:

   ```bash
   pnpm dev
   ```

8. Abre <http://localhost:3000/admin>. Mientras no exista ningún usuario, Payload muestra la pantalla de creación del primer usuario: ese usuario será **administrador** automáticamente.

> **Advertencia:** crea el primer administrador **antes** de exponer el sitio a internet (por ejemplo con Cloudflare Tunnel). Mientras no exista ningún usuario, cualquiera que llegue a `/admin` podría crear la cuenta de administrador.

## Scripts

| Script | Descripción |
| --- | --- |
| `pnpm dev` | Servidor de desarrollo |
| `pnpm build` | Compilación de producción |
| `pnpm start` | Servidor de producción (requiere `build`) |
| `pnpm typecheck` | Revisión de tipos con TypeScript |
| `pnpm generate:types` | Regenera `src/payload-types.ts` |
| `pnpm generate:importmap` | Regenera el mapa de importaciones del panel |
| `pnpm payload` | CLI de Payload |
| `pnpm migrate` | Ejecuta las migraciones pendientes |
| `pnpm migrate:create` | Crea una migración nueva |

Ejecuta `pnpm generate:types` cada vez que cambies colecciones o campos. El proyecto usa migraciones (`push` desactivado): cada cambio en el esquema requiere `pnpm migrate:create <nombre>` y después `pnpm migrate`.

## Roles

| Rol | Etiqueta | Permisos en la fase 1 |
| --- | --- | --- |
| `admin` | Administrador | Crear, listar, editar y eliminar usuarios; cambiar roles; desbloquear cuentas |
| `editor` | Editor | Ver y editar solo su propia cuenta |
| `colaborador` | Colaborador | Ver y editar solo su propia cuenta |

- Solo un administrador puede asignar o cambiar el campo `rol`. Los usuarios nuevos son `colaborador` por defecto.
- El primer usuario creado es siempre administrador.
- Nadie puede eliminar su propia cuenta, y un administrador no puede quitarse a sí mismo el rol de administrador; así el administrador que actúa siempre sobrevive, incluso en borrados masivos.
- Tras 5 intentos fallidos de inicio de sesión la cuenta se bloquea 15 minutos. La sesión dura 8 horas.
- Las cookies usan `SameSite=Lax` y son `secure` solo si `NEXT_PUBLIC_SERVER_URL` empieza con `https`.

Los permisos de editores y colaboradores sobre el contenido se definirán cuando existan las colecciones de contenido.

## Estructura de carpetas

```
.
├── docker-compose.yml        Base de datos PostgreSQL (solo desarrollo)
├── docs/
│   └── copias-de-seguridad.md  Plan de copias de seguridad (pendiente)
├── next.config.ts
├── src/
│   ├── access/               Funciones de control de acceso y roles
│   ├── app/
│   │   ├── (frontend)/       Sitio público
│   │   └── (payload)/        Panel de administración y API REST de Payload
│   ├── collections/          Colecciones de Payload (por ahora, Users)
│   ├── migrations/           Migraciones de la base de datos (generadas)
│   ├── env.ts                Lectura y validación de variables de entorno
│   └── payload.config.ts     Configuración de Payload
└── .env.example              Plantilla de variables de entorno
```

`src/payload-types.ts` y `src/app/(payload)/admin/importMap.js` se generan con los scripts correspondientes. GraphQL está desactivado; solo se usa la API REST.

## Copias de seguridad

El plan está documentado en [`docs/copias-de-seguridad.md`](docs/copias-de-seguridad.md). Aún no está implementado.
