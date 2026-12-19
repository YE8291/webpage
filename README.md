# Yellow Experience 8291 — Sitio web

Sitio web público y bilingüe (español por defecto, inglés opcional) del equipo FRC Yellow Experience 8291, de Torreón, Coahuila, con un panel de administración pensado para personas que no programan.

Pila tecnológica: Next.js 16 + Payload CMS 3 + PostgreSQL, TypeScript y pnpm.

> **Estado: fase 2.** Ya existen la base del proyecto, los usuarios con roles y todo el modelo de contenido del panel de administración (divisiones, áreas, actividades, patrocinadores, temporadas, robots, herramientas, imágenes, página de inicio y configuración) con permisos, borradores, papelera y contenido de ejemplo. La página pública sigue siendo provisional ("sitio en construcción"): las páginas públicas llegan en la fase 3.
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

9. (Opcional) Con la base de datos recién migrada y **sin contenido**, carga el contenido de ejemplo para probar el panel (ver [Contenido de ejemplo](#contenido-de-ejemplo-seed)):

   ```bash
   pnpm seed
   ```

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
| `pnpm seed` | Carga contenido de ejemplo (solo si la base no tiene contenido) |

Ejecuta `pnpm generate:types` cada vez que cambies colecciones o campos. El proyecto usa migraciones (`push` desactivado): cada cambio en el esquema requiere `pnpm migrate:create <nombre>` y después `pnpm migrate`.

## Roles y permisos

| Rol | Etiqueta | Qué puede hacer |
| --- | --- | --- |
| `admin` | Administrador | Todo: usuarios, configuración del sitio, contenido, publicar, papelera y eliminación definitiva |
| `editor` | Editor | Crear, editar, **publicar y despublicar** contenido; restaurar versiones; mandar a la papelera y restaurar de ella; administrar divisiones y niveles de patrocinio; subir y editar cualquier imagen. No elimina definitivamente, no cambia la configuración ni administra usuarios |
| `colaborador` | Colaborador | Crear y editar **todo el contenido, pero solo como borrador** (un editor o administrador lo publica); subir imágenes y editar las que subió él mismo. No publica, no despublica, no restaura versiones, no usa la papelera, no elimina y solo lee divisiones, niveles y configuración |
| Visitante | (sin cuenta) | Solo lee lo **publicado** y fuera de la papelera. No ve borradores, versiones, papelera ni usuarios |

Detalles que conviene saber:

- Todas las reglas se aplican en el **servidor** (ver `src/access/` y `src/hooks/`), no solo ocultando botones. En particular, cualquier guardado de un colaborador (con `draft=true`, sin él, masivo, duplicado, autoguardado, con `_status: published`...) se convierte en borrador y nunca toca la versión publicada.
- Las herramientas solo son visibles para el público mientras esté activada la opción **Mostrar la sección de herramientas** en Configuración (apagada por defecto).
- La eliminación **definitiva** (vaciar la papelera) es solo del administrador; el editor únicamente manda a la papelera y restaura.
- No se puede eliminar una división con áreas ni un nivel con patrocinadores (aunque estén en la papelera): el panel muestra un mensaje en español e inglés.
- Las imágenes: solo JPG, PNG, WebP y AVIF (nunca SVG), hasta 10 MB. Si en la foto aparecen personas, no se puede guardar sin confirmar que existe autorización. Al subirlas se vuelven a codificar: se corrige la orientación y se **eliminan los metadatos (EXIF/GPS)**. Se generan tamaños en WebP (miniatura, tarjeta y grande).
- Las personas con cuenta nunca se exponen en la API pública; en las imágenes el campo `subidoPor` solo lo ve el personal.
- Solo un administrador puede asignar o cambiar el campo `rol`. Los usuarios nuevos son `colaborador` por defecto.
- El primer usuario creado es siempre administrador.
- Nadie puede eliminar su propia cuenta, y un administrador no puede quitarse a sí mismo el rol de administrador; así el administrador que actúa siempre sobrevive, incluso en borrados masivos.
- Tras 5 intentos fallidos de inicio de sesión la cuenta se bloquea 15 minutos. La sesión dura 8 horas.
- Las cookies usan `SameSite=Lax` y son `secure` solo si `NEXT_PUBLIC_SERVER_URL` empieza con `https`.

## Contenido del panel

| Grupo del panel | Colección | Notas |
| --- | --- | --- |
| Contenido | Actividades | Borradores, versiones (20), papelera, enlace automático |
| Contenido | Imágenes (`media`) | Papelera; texto alternativo y autorización de personas |
| Contenido | Página de inicio (global) | Borradores y versiones |
| Equipo | Divisiones, Áreas, Temporadas, Robots, Herramientas | Áreas, temporadas, robots y herramientas con borradores y papelera |
| Patrocinio | Niveles de patrocinio, Patrocinadores | Niveles editables (inicial: Oro, Plata y Bronce) |
| Configuración | Configuración del sitio (global), Usuarios | Solo administradores |

- Todo el contenido está en español (por defecto) e inglés; lo que falte en inglés se muestra en español. Para guardar un texto obligatorio basta con escribirlo en español.
- Cada documento con borradores conserva hasta 20 versiones.
- Los enlaces (`slug`) se generan solos a partir del nombre en español, sin acentos, y se vuelven únicos; se pueden editar.
- Las direcciones web solo admiten `http://` y `https://` (se rechaza `javascript:` y similares), también al guardar borradores. Los textos con formato admiten párrafos, títulos h2-h4, negrita, cursiva, listas y enlaces.

## Contenido de ejemplo (seed)

```bash
pnpm seed
```

Carga contenido ficticio, en español e inglés y ya publicado, para probar el panel: imágenes de relleno amarillas y negras generadas con `sharp` (sin personas ni descargas), las divisiones Administración (Finanzas, Educación STEAM, Comunicación) e Ingeniería (Diseño, Programación, Electrónica), los niveles Oro, Plata y Bronce, 5 patrocinadores ficticios, 4 actividades (2 pasadas y 2 próximas respecto al día de ejecución), 1 temporada y 1 robot de ejemplo, 2 herramientas (con la sección apagada) y los datos de Inicio y Configuración del equipo.

- **Se niega a ejecutarse, sin cambiar nada, si ya existe cualquier contenido** (incluidas imágenes y los datos de Inicio o Configuración).
- **Nunca crea ni modifica usuarios.**
- Todo se guarda en una sola transacción: si algo falla, no queda nada a medias.
- Lo ficticio está marcado como "de prueba" / "sample". No inventes resultados reales: reemplaza o elimina estos datos antes de publicar el sitio.

## Imágenes subidas y `MEDIA_DIR`

Las imágenes se guardan en disco en la carpeta indicada por la variable de entorno `MEDIA_DIR` (por defecto `./media`, relativa a donde se ejecuta el servidor; está en `.gitignore`). La carpeta debe poder escribirse por el usuario que ejecuta el servidor y debe incluirse en las copias de seguridad.

## Estructura de carpetas

```
.
├── docker-compose.yml        Base de datos PostgreSQL (solo desarrollo)
├── docs/
│   └── copias-de-seguridad.md  Plan de copias de seguridad (pendiente)
├── media/                    Imágenes subidas (MEDIA_DIR; no se versiona)
├── next.config.ts
├── src/
│   ├── access/               Funciones de control de acceso y roles
│   ├── app/
│   │   ├── (frontend)/       Sitio público (provisional hasta la fase 3)
│   │   └── (payload)/        Panel de administración y API REST de Payload
│   ├── collections/          Colecciones de Payload (Users, Media, Areas, Actividades...)
│   ├── fields/               Campos reutilizables (slug, URL, color, texto con formato...)
│   ├── globals/              Globales: Inicio y Configuración
│   ├── hooks/                Ganchos: colaboradores solo borrador, bloqueo de borrado en uso
│   ├── migrations/           Migraciones de la base de datos (generadas)
│   ├── seed/                 Contenido de ejemplo (pnpm seed)
│   ├── env.ts                Lectura y validación de variables de entorno
│   └── payload.config.ts     Configuración de Payload
└── .env.example              Plantilla de variables de entorno
```

`src/payload-types.ts` y `src/app/(payload)/admin/importMap.js` se generan con los scripts correspondientes. GraphQL está desactivado; solo se usa la API REST.

## Copias de seguridad

El plan está documentado en [`docs/copias-de-seguridad.md`](docs/copias-de-seguridad.md). Aún no está implementado. Recuerda respaldar también la carpeta `MEDIA_DIR`.
