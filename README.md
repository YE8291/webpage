# Yellow Experience 8291 — Sitio web

Sitio web público y bilingüe (español por defecto, inglés opcional) del equipo FRC Yellow Experience 8291, de Torreón, Coahuila, con un panel de administración pensado para personas que no programan.

Pila tecnológica: Next.js 16 + Payload CMS 3 + PostgreSQL, TypeScript y pnpm.

> **Estado: fase 3.** Ya existen la base del proyecto, los usuarios con roles, todo el modelo de contenido del panel y **las páginas públicas bilingües** (español e inglés): inicio, áreas, actividades, patrocinadores, robots y herramientas, con vista previa de borradores para el personal. Los formularios de contacto (unirse y patrocinar), el mapa del sitio, `robots.txt` y los datos estructurados llegan en la fase 4; mientras tanto, los llamados a la acción usan un enlace `mailto:` al correo configurado.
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

## Sitio público (fase 3)

### Rutas

Todas existen en `/es/...` y `/en/...` con los mismos segmentos.

| Ruta | Contenido |
| --- | --- |
| `/` | Redirige a `/es` o `/en`: primero la elección guardada (cookie `idioma`, se guarda al usar el selector), luego `Accept-Language` y, si nada coincide, español |
| `/es`, `/en` | Inicio: portada, quiénes somos y cifras, divisiones con sus áreas, próximas actividades, patrocinadores destacados y cierre para unirse o patrocinar. Las secciones vacías o apagadas en Inicio no se muestran |
| `/areas`, `/areas/[slug]` | Áreas agrupadas por división; detalle con qué hace, descripción y galería |
| `/actividades`, `/actividades/[slug]` | Próximas y pasadas por separado; detalle con fecha, lugar, mapa, costo, descripción y galería. Horas en `America/Monterrey`. Una actividad pasa a "pasada" al terminar (o, sin fecha de fin, al terminar el día en que empieza) |
| `/patrocinadores` | Por nivel, con tamaño según el nivel, y la sección "Patrocínanos" con los beneficios y el correo |
| `/robots`, `/robots/[slug]` | Temporadas (la más reciente primero) con resultados, premios y robots; detalle con especificaciones, video (enlace o YouTube sin cookies, que se carga solo al pedirlo) y galería |
| `/herramientas` | Solo existe (y aparece en el menú, como desplegable) con **Mostrar la sección de herramientas** activado; si no, da 404 |
| cualquier otra | 404 localizado con estado 404 |

### Cómo está hecho

- Componentes de servidor con la API local de Payload. **Siempre con `overrideAccess: false`** y sin usuario (salvo en la vista previa): así los borradores, la papelera y las herramientas apagadas nunca llegan al público. Todas las consultas están en `src/lib/datos.ts`, con `cache()` de React para no repetirlas en una misma petición.
- Las páginas se generan en cada petición (`force-dynamic`): un cambio publicado en el panel se ve de inmediato, y `pnpm build` no necesita base de datos.
- `src/proxy.ts` decide el idioma de `/` y reescribe las rutas sin idioma a un 404 localizado.
- Textos de la interfaz: `src/i18n/diccionario.ts` (un diccionario tipado por idioma).
- Diseño: `src/app/(frontend)/tokens.css` (todos los valores del diseño) y `sitio.css`. Los colores primario, de fondo y de texto salen de Configuración; el color de texto sobre el primario (negro o blanco) se calcula por contraste en `src/lib/color.ts`, y un texto ilegible sobre el fondo se corrige automáticamente. Tipografía: Archivo variable (`@fontsource-variable/archivo`, con eje de ancho), servida desde el propio sitio.
- El número del equipo aparece como el bumper de un robot solo en la portada y como logotipo de texto en el encabezado; si se sube un logotipo en Configuración, lo reemplaza en el encabezado y el pie.
- Imágenes: `<img>` con `srcset` a partir de los tamaños que genera Payload (sin el optimizador de Next).
- Los textos en inglés que falten se muestran en español, pero **no** se marcan con `lang="es"`.

### Vista previa para el personal

En Áreas, Actividades, Robots y Página de inicio, el botón **Vista previa** del panel abre `/vista-previa?coleccion=...&slug=...&idioma=...`. Esa ruta exige una sesión del panel (administrador, editor o colaborador), activa el modo borrador de Next y redirige a la página pública real, construida solo desde la colección y el slug ya validados (nunca desde una dirección recibida). Se muestra una barra "Vista previa" con el enlace para salir (`/vista-previa/salir`). En modo borrador **cada petición vuelve a comprobar la sesión** antes de leer borradores: una cookie de borrador sin sesión válida no muestra nada. Los documentos en la papelera no se ven ni en la vista previa.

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
│   │   ├── (frontend)/       Sitio público: [lang]/ (páginas), vista-previa/, tokens.css y sitio.css
│   │   └── (payload)/        Panel de administración y API REST de Payload
│   ├── components/           Piezas del sitio público (cabecera, menú, pie, imágenes...)
│   ├── collections/          Colecciones de Payload (Users, Media, Areas, Actividades...)
│   ├── fields/               Campos reutilizables (slug, URL, color, texto con formato...)
│   ├── globals/              Globales: Inicio y Configuración
│   ├── i18n/                 Diccionarios es/en del sitio público
│   ├── lib/                  Consultas (datos.ts), colores, fechas, metadatos y vista previa
│   ├── hooks/                Ganchos: colaboradores solo borrador, bloqueo de borrado en uso
│   ├── migrations/           Migraciones de la base de datos (generadas)
│   ├── seed/                 Contenido de ejemplo (pnpm seed)
│   ├── proxy.ts              Idioma de "/" y 404 localizado
│   ├── env.ts                Lectura y validación de variables de entorno
│   └── payload.config.ts     Configuración de Payload
└── .env.example              Plantilla de variables de entorno
```

`src/payload-types.ts` y `src/app/(payload)/admin/importMap.js` se generan con los scripts correspondientes. GraphQL está desactivado; solo se usa la API REST.

## Copias de seguridad

El plan está documentado en [`docs/copias-de-seguridad.md`](docs/copias-de-seguridad.md). Aún no está implementado. Recuerda respaldar también la carpeta `MEDIA_DIR`.
