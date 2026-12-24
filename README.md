# Golden Yellow Experience 8291 — Sitio web

Sitio web público y bilingüe (español por defecto, inglés opcional) del equipo FRC Golden Yellow Experience 8291, de Torreón, Coahuila, con un panel de administración pensado para personas que no programan.

Pila tecnológica: Next.js 16 + Payload CMS 3 + PostgreSQL, TypeScript y pnpm.

> **Estado: fase 4.** Además de la base, los roles, el panel y las páginas públicas bilingües, ya existen **los formularios Únete y Patrocínanos con la colección Mensajes**, la página de privacidad, el mapa del sitio, `robots.txt`, los datos estructurados y las pruebas automáticas (`pnpm test`).
>
> La rama `master` conserva el sitio anterior; esta rama (`golden`) es la reconstrucción.

Para publicar el sitio en un servidor ve directo a [Producción con Docker](#producción-con-docker). Lo que sigue hasta esa sección es para desarrollo.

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
   docker compose -f docker-compose.dev.yml up -d
   docker compose -f docker-compose.dev.yml ps   # espera a que el estado sea "healthy"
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
| `pnpm test` | Pruebas automáticas (ver [Pruebas](#pruebas)) |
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
| `/privacidad`, `/terminos`, `/terceros`, `/cookies` | Textos legales (Configuración) |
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

## Formularios y mensajes (fase 4)

Páginas `/es/unete`, `/en/unete`, `/es/patrocinanos`, `/en/patrocinanos` y `/es/privacidad`, `/en/privacidad`. Los botones de unirse y patrocinar del inicio y de Patrocinadores llevan a ellas; el correo de contacto sigue en el pie.

- **Únete** pide solo: nombre, correo, área de interés (las áreas publicadas más "Aún no lo sé") y mensaje. A propósito **no** pide teléfono, edad, escuela ni domicilio, porque pueden escribir menores de edad. **Patrocínanos** pide empresa u organización, persona de contacto, correo, nivel de interés (opcional) y mensaje. Ambos exigen marcar que se leyó el aviso de privacidad.
- **Los mensajes solo se guardan en el panel** (colección **Mensajes**, grupo Mensajes). No se avisa de ellos por correo (ver [Notificaciones por correo](#notificaciones-por-correo)): hay que revisar el panel. El tablero muestra cuántos mensajes nuevos hay (solo a administradores y editores) y la lista tiene atajos para filtrar por estado.
- **Permisos de Mensajes:** administrador y editor leen y cambian el **estado** (nuevo, leído, atendido) y las **notas internas**; solo el administrador borra; colaborador y público no tienen ningún acceso, tampoco por la API REST. Lo que escribió la persona es de solo lectura, y los mensajes no se pueden crear desde el panel ni por la API: solo el manejador del formulario en el servidor (`src/lib/envios.ts`) los crea.
- El área o nivel elegido se guarda **como texto** (el nombre que tenía al enviarse), no como relación: borrar un área no rompe ni pierde el mensaje, y los mensajes no impiden borrar áreas.
- **Aviso de privacidad:** se edita en Configuración, pestaña **Privacidad** (con versión en español e inglés). La migración y el contenido de ejemplo cargan un texto de **prueba marcado como pendiente de revisión por el equipo**; no es un texto legal. Reemplázalo antes de publicar. Si el campo se vacía, `/privacidad` muestra un aviso de que aún no está publicado (con el correo de contacto) y no falla.
- **Validación y accesibilidad:** el servidor valida y limita la longitud de cada campo (nombre 100, empresa 150, correo 254, mensaje 10 a 2000 caracteres); los errores salen por campo, en el idioma de la página, con un resumen enlazado, y se conserva lo escrito. Funciona **sin JavaScript** (Server Actions con `useActionState`).
- **Antispam sin servicios externos** (`src/lib/antispam.ts`): campo trampa oculto (si se llena, se responde "éxito" sin guardar); token firmado con la hora de carga (tiempo mínimo de 3 s, caduca a las 2 h); marca única por formulario cargado, de modo que un doble clic o una recarga **no duplican** el mensaje (se guarda solo su huella SHA-256, con índice único); y límite de **10 intentos por hora por IP**. Los límites viven en memoria del proceso (se reinician con el servidor y se liberan solos al pasar la hora).
- **IP del visitante:** por defecto **no se lee ninguna cabecera** (son falsificables). Con `TRUSTED_PROXY_HEADER` se elige la cabecera de un proxy de confianza (`cf-connecting-ip` para Cloudflare Tunnel). Si la IP no se conoce, todos comparten un cupo global de 60 intentos por hora (no es un bloqueo permanente: se libera solo). Los formularios **no guardan la IP** (el Registro de actividad del panel sí la guarda 180 días), y los registros de error no llevan datos personales. Con Cloudflare Tunnel conviene que el servidor no sea accesible por otra vía (por ejemplo la red local), porque por ahí cualquiera podría enviar esa cabecera.

### Server Actions detrás de un proxy o por IP local

Next acepta un envío solo si el `Origin` coincide con el `Host` (o `X-Forwarded-Host`). Comprobado en la fase 4:

- Acceso por una IP o nombre de la red local (`http://192.168.x.x:3000`): funciona sin configurar nada, siempre que el navegador y el servidor vean el mismo host.
- Proxy que conserva el `Host` público (Cloudflare Tunnel lo hace por defecto) o que envía `X-Forwarded-Host`: funciona sin configurar nada.
- Proxy que **cambia** el `Host` (por ejemplo a `localhost:3000`) sin enviar `X-Forwarded-Host`: el envío falla con error 500 ("Invalid Server Actions request" en el registro del servidor). Solución: definir `ALLOWED_ORIGINS=sitio.ejemplo.com` (host público, sin esquema) y **reiniciar** el servidor.

## Buscadores y datos estructurados

- `/sitemap.xml` y `/robots.txt` se generan en cada petición con lo **publicado**: sin borradores, sin papelera, sin `/admin`, `/api` ni `/vista-previa`, y sin `/herramientas` mientras ese interruptor esté apagado. Cada página aparece en español e inglés con sus alternativas `hreflang`.
- Todas las páginas llevan `canonical`, `hreflang` (es, en y x-default), Open Graph y la URL absoluta se arma con `NEXT_PUBLIC_SERVER_URL`. Datos estructurados JSON-LD: **Organization** en el inicio y **Event** en las actividades que tienen título, fecha de inicio y lugar; el JSON se escapa (`<` como `\u003c`).
- **Indexación bloqueada por defecto:** mientras `ALLOW_INDEXING` no sea `true`, `robots.txt` dice `Disallow: /`, el mapa del sitio va vacío y todas las páginas llevan `noindex, nofollow`. Actívala solo al publicar el sitio definitivo.

## Pruebas

```bash
pnpm test
```

Usa `node:test` (sin dependencias nuevas; TypeScript se ejecuta con el `tsx` que ya trae Payload). Cubre los permisos por rol de Mensajes (incluida la API REST real), que los borradores, la papelera y las herramientas apagadas no sean públicos, el mapa del sitio, la validación y el antispam, los datos estructurados y las utilidades de color.

Las pruebas con base de datos necesitan **una base PostgreSQL exclusiva para pruebas**, vacía y con nombre terminado en `_test`, indicada en `TEST_DATABASE_URL` (en `.env` o en el entorno):

```bash
createdb -h 127.0.0.1 -p 5433 -U yellow yellow_web_test
TEST_DATABASE_URL=postgresql://yellow:...@127.0.0.1:5433/yellow_web_test pnpm test
```

Aplican las migraciones solas. **Se niegan a correr** si falta `TEST_DATABASE_URL`, si el nombre no termina en `_test`, si es la misma base que `DATABASE_URL` o si la base tiene contenido o usuarios que no sean de las pruebas; nunca leen `DATABASE_URL` para conectarse. Solo borran lo que ellas crean (todo lleva el prefijo `prueba-automatica`).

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

## Notificaciones por correo

| Aviso | Cuándo sale | Quién lo recibe |
| --- | --- | --- |
| Listo para revisión | Un colaborador enciende la casilla **Listo para revisión** (barra lateral de Actividades, Áreas, Patrocinadores, Temporadas, Robots, Herramientas y Página de inicio) | Administradores y editores |
| Publicado | Un **editor** publica algo: nuevo, desde borrador o al guardar cambios sobre algo publicado. Si publica un administrador no se avisa | Administradores |
| Cambio de contraseña | Alguien usa «¿Olvidaste tu contraseña?» en `/admin` | La cuenta que lo pide |
| Dispositivo nuevo | Una cuenta entra desde un navegador que no se conocía | La propia cuenta, siempre |
| Resumen semanal | Lunes 8:00 (Torreón) | Administradores activos con notificaciones |

- El aviso de revisión sale solo cuando la casilla pasa de apagada a encendida; volver a guardar no lo repite. Como el panel autoguarda, sale unos segundos después de marcarla. Al publicar, la casilla se apaga sola.
- El tablero muestra a administradores y editores lo que está pendiente, y las listas tienen la columna y el filtro **Listo para revisión**.
- Lo que sigue se refiere a los avisos de revisión y publicación (los de seguridad se describen en [Acceso y seguridad](#acceso-y-seguridad)). No los reciben quien hizo la acción, las cuentas bloqueadas o desactivadas ni quien desactivó **Recibir notificaciones por correo** en su cuenta (activada por defecto; un administrador puede cambiarla a cualquiera).
- Como máximo **un correo por documento y tipo de aviso cada 10 minutos**. El límite vive en la memoria del servidor: se reinicia con él.
- Divisiones, niveles de patrocinio, imágenes y Configuración del sitio no tienen borradores y no generan avisos.
- El envío ocurre después de guardar y nunca hace fallar un guardado. Si falla, se registra (sin direcciones ni textos) y **no se reintenta**; lo que esté en cola al reiniciar el servidor se pierde.
- Los enlaces de los correos usan `NEXT_PUBLIC_SERVER_URL`.

### Configurar el correo con Gmail

1. Usa una cuenta de Gmail del equipo (no una personal).
2. Activa la **verificación en dos pasos** en esa cuenta (obligatoria para el paso siguiente).
3. En <https://myaccount.google.com/apppasswords> crea una **contraseña de aplicación** y cópiala sin espacios. La contraseña normal de la cuenta no sirve.
4. En `.env`:

   ```
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=465
   SMTP_SECURE=true
   SMTP_USER=equipo@gmail.com
   SMTP_PASS=la-contraseña-de-aplicación
   SMTP_FROM="Golden Yellow Experience 8291 <equipo@gmail.com>"
   ```

   Si el puerto 465 está bloqueado, usa `SMTP_PORT=587` y `SMTP_SECURE=false` (se exige STARTTLS).

5. Reinicia: en producción `docker compose up -d`; en desarrollo, detén y vuelve a iniciar `pnpm dev`.
6. Comprueba con «¿Olvidaste tu contraseña?» en `/admin` y revisa `docker compose logs web` si no llega.

Sin `SMTP_HOST` (o con un valor mal escrito) el sitio funciona igual, no envía nada y deja una advertencia al arrancar. Gmail limita los envíos diarios (alrededor de 500 destinatarios en una cuenta gratuita, 2000 en Google Workspace); cada aviso cuenta un correo por persona.

## Acceso y seguridad

### Entrar con Google

Opcional. Con `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` aparece **Entrar con Google** en `/admin/login`; sin ellas no hay botón y `/auth/google` responde 404. La contraseña sigue funcionando para todos.

- **No hay registro:** solo entra quien un administrador ya dio de alta en **Usuarios** con ese correo (se compara en minúsculas).
- La primera vez se guarda el identificador de la cuenta de Google. Desde entonces se exige el mismo: un correo reciclado no hereda la cuenta. Un administrador puede usar **Desvincular Google** en el usuario.
- Rechaza cuentas desactivadas o bloqueadas. Con `GOOGLE_ALLOWED_DOMAINS` exige además que la cuenta sea de ese dominio de Google Workspace (claim `hd` igual al dominio del correo).
- Rutas: `/auth/google` (ida) y `/auth/google/callback` (retorno). Flujo de código con PKCE, `state` y `nonce` en una cookie firmada de 10 minutos y de un solo uso, `id_token` verificado contra las claves de Google, y límite de 30 intentos por IP cada 15 minutos. La sesión es la misma que con contraseña (8 horas).
- Los mensajes de error son genéricos a propósito; el motivo queda en el **Registro de actividad**.

#### Crear la credencial en Google Cloud Console

1. En <https://console.cloud.google.com> crea un proyecto (p. ej. «Sitio 8291»).
2. **Google Auth Platform → Branding / Audience** (pantalla de consentimiento): nombre de la aplicación y correo de contacto. Público:
   - **Interno** si el proyecto pertenece a la organización de Google Workspace de la escuela (lo crea o autoriza su administrador): solo entran cuentas de la escuela.
   - **Externo** en caso contrario; puede quedarse en **Prueba** agregando como *usuarios de prueba* a cada persona del equipo (máximo 100).
3. **Clients → Create client**, tipo **Aplicación web**:
   - *Orígenes autorizados de JavaScript:* la dirección del sitio, p. ej. `https://equipo.ejemplo.org`.
   - *URI de redirección autorizados:* `https://equipo.ejemplo.org/auth/google/callback` (es decir, `${NEXT_PUBLIC_SERVER_URL}/auth/google/callback`, sin barra final).
4. Copia el ID de cliente y el secreto a `.env` (`GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET`) y ejecuta `docker compose up -d`.

Google solo admite `http` para `localhost`: desde una IP de la red local el botón no funciona (la contraseña sí).

`GOOGLE_OIDC_TEST_ISSUER` es **solo para pruebas** (ver `.env.example` y `test/oidcFalso.ts`); nunca la definas en un servidor.

### Cuenta activa

En cada usuario, **Cuenta activa** (encendida por defecto; solo un administrador la cambia, y no en la suya). Al apagarla la persona no entra de ninguna forma y sus sesiones abiertas dejan de valer al momento.

### Aviso de dispositivo nuevo

Al entrar (con cualquier método) se deja una cookie aleatoria de dispositivo; la base solo guarda su huella. Si la cuenta no conocía ese dispositivo, se le manda un correo con fecha (hora de Torreón), método, navegador, sistema e IP si se conoce. No depende de la preferencia de notificaciones. La primera vez que cada persona entre tras instalar esta versión recibirá uno. Necesita SMTP.

### Registro de actividad

En el panel, **Configuración → Registro de actividad** (solo administradores; nadie lo edita ni borra): inicios y cierres de sesión, intentos fallidos, bloqueos, accesos denegados con Google, dispositivos nuevos, publicar, despublicar, papelera, borrados y cambios de usuarios, con IP (si se conoce) y navegador. Se purga a los **180 días**. Del correo de quien no está registrado no se guarda nada (con Google, solo el dominio). Los intentos fallidos se anotan como máximo 60 por hora y por IP, para que nadie llene la base.

### Resumen semanal

Los lunes a las 8:00 de Torreón, a los administradores activos con notificaciones. Lo programa el propio servidor y guarda hasta dónde envió: no se duplica tras un reinicio y, si estaba apagado el lunes, sale al arrancar. En el Registro de actividad, el botón **Enviarme el resumen de prueba** manda los últimos 7 días solo a quien lo pulsa.

## Información legal

`/es|en/terminos`, `/terceros` y `/cookies`, enlazadas en el pie junto al aviso de privacidad e incluidas en el mapa del sitio. Se editan en **Configuración → Legal**. La migración rellena esos textos solo donde estén vacíos (los originales están en `src/seed/legal.ts`); revísalos antes de publicar. En una instalación nueva sin contenido de ejemplo quedan vacíos y la página lo avisa. El aviso de privacidad actualizado (`avisoPrivacidadActualEs/En`) solo se carga con `pnpm seed`: en un sitio que ya existe hay que actualizarlo a mano en **Configuración → Privacidad**.

## Métricas (Cloudflare Web Analytics)

No usa cookies. Elige **una** de las dos formas, nunca ambas (se contaría doble):

1. **Con token:** en Cloudflare, *Web Analytics → Add a site*, copia el `token` del fragmento (no pegues el fragmento) en `CLOUDFLARE_WEB_ANALYTICS_TOKEN` y ejecuta `docker compose up -d`. El sitio lo carga solo en las páginas públicas (no en `/admin` ni en la vista previa).
2. **Sin token:** como el dominio pasa por Cloudflare, puedes activar la medición automática en *Web Analytics* del panel de Cloudflare y dejar la variable vacía. Cloudflare inyecta el fragmento en todas las páginas HTML, también `/admin`, salvo que lo excluyas con sus reglas.

## Contenido del panel

| Grupo del panel | Colección | Notas |
| --- | --- | --- |
| Contenido | Actividades | Borradores, versiones (20), papelera, enlace automático |
| Contenido | Imágenes (`media`) | Papelera; texto alternativo y autorización de personas |
| Contenido | Página de inicio (global) | Borradores y versiones |
| Equipo | Divisiones, Áreas, Temporadas, Robots, Herramientas | Áreas, temporadas, robots y herramientas con borradores y papelera |
| Patrocinio | Niveles de patrocinio, Patrocinadores | Niveles editables (inicial: Oro, Plata y Bronce) |
| Mensajes | Mensajes | Solo administrador y editor; los envían los formularios públicos |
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

## Producción con Docker

Pensado para un servidor Ubuntu modesto (Core i3, 6 GB de RAM). `docker-compose.yml` levanta tres servicios:

| Servicio | Qué es | Memoria máxima |
| --- | --- | --- |
| `db` | PostgreSQL 17, sin puertos hacia fuera | 1 GB |
| `web` | El sitio. Al arrancar aplica las migraciones; si una falla, **no sirve el sitio** | 2 GB |
| `cloudflared` | El túnel de Cloudflare (solo con `COMPOSE_PROFILES=tunel`) | 256 MB |

Los datos viven en los volúmenes `golden-yellow_pgdata` y `golden-yellow_media`. `docker compose down` los conserva; **`docker compose down -v` los borra**.

### 1. Requisitos (una sola vez)

```bash
sudo apt update
sudo apt install -y docker.io docker-compose-v2 docker-buildx git openssl
sudo systemctl enable --now docker      # arranca Docker al encender el servidor
sudo usermod -aG docker "$USER"         # después cierra la sesión y vuelve a entrar
```

(El grupo `docker` equivale a permisos de administrador: añade solo a quien administre el servidor.)

### 2. Clonar y configurar

```bash
git clone -b golden https://github.com/YE8291/webpage.git golden
cd golden
git checkout golden
cp .env.example .env
chmod 600 .env
openssl rand -hex 32                # valor para PAYLOAD_SECRET
openssl rand -hex 32                # otro, para POSTGRES_PASSWORD
nano .env
```

En `.env` completa:

- `PAYLOAD_SECRET` y `POSTGRES_PASSWORD`: los dos valores generados.
- `NEXT_PUBLIC_SERVER_URL`: la dirección pública, por ejemplo `https://equipo.ejemplo.org` (sin barra final). Queda compilada en el sitio: **si la cambias, ejecuta `docker compose up -d --build`**.
- `ALLOW_INDEXING=true` solo cuando el sitio sea el definitivo.
- `SMTP_*`: opcional, para los avisos por correo (ver [Notificaciones por correo](#notificaciones-por-correo)).
- `GOOGLE_*` y `CLOUDFLARE_WEB_ANALYTICS_TOKEN`: opcionales (ver [Acceso y seguridad](#acceso-y-seguridad) y [Métricas](#métricas-cloudflare-web-analytics)).
- `DATABASE_URL` se ignora en producción. `TRUSTED_PROXY_HEADER` ya vale `cf-connecting-ip`.

Deja todavía comentadas `COMPOSE_PROFILES` y `TUNNEL_TOKEN`: primero se crea el administrador.

### 3. Arrancar

```bash
docker compose up -d --build
docker compose ps        # espera a que web diga "healthy"
docker compose logs web  # deben verse las migraciones aplicadas
```

La primera construcción tarda varios minutos. El sitio queda en `http://127.0.0.1:3000`, visible **solo desde el propio servidor**. Desde otra computadora de la red puedes abrirlo con un túnel SSH (`ssh -L 3000:127.0.0.1:3000 usuario@servidor`) y visitar <http://localhost:3000>.

### 4. Primer administrador o datos existentes

**Antes de activar el túnel** elige una opción (mientras no haya usuarios, cualquiera que llegue a `/admin` puede crear el administrador):

- **Sitio nuevo:** abre <http://localhost:3000/admin> y crea el primer usuario. Si la dirección pública es `https://`, el panel solo mantiene la sesión por esa dirección: tras crear el usuario, inicia sesión desde el dominio público cuando el túnel esté activo.
- **Traer datos de otra instalación:** en la máquina de origen genera el volcado y empaqueta las imágenes:

  ```bash
  pg_dump -Fc -h 127.0.0.1 -p 5433 -U yellow -d yellow_web -f golden.dump
  tar -C media -cf golden-media.tar .
  ```

  Copia ambos archivos al servidor y ejecuta:

  ```bash
  scripts/importar.sh golden.dump golden-media.tar
  ```

  Pide escribir `REEMPLAZAR`, porque sustituye la base y las imágenes; después aplica las migraciones. Los usuarios y contraseñas son los del origen.

### 5. Cloudflare Tunnel

1. En el panel de Cloudflare (Zero Trust → Networks → Tunnels) crea un túnel de tipo **Cloudflared** y copia su **token** (la cadena larga que aparece en el comando de instalación; no instales nada con ese comando).
2. En el túnel agrega un **Public Hostname** con tu dominio y como servicio **`http://web:3000`** (tipo HTTP, URL `web:3000`). No uses `localhost`.
3. En `.env` quita el `#` y completa:

   ```
   COMPOSE_PROFILES=tunel
   TUNNEL_TOKEN=<el token>
   ```

4. `docker compose up -d` y revisa `docker compose logs cloudflared`.

### Uso diario

Todos los comandos se ejecutan dentro de la carpeta del repositorio.

```bash
# Actualizar (haz un respaldo antes)
scripts/respaldar.sh ~/respaldos
git pull
docker compose up -d --build
docker image prune -f          # borra imágenes viejas

# Estado y registros
docker compose ps
docker compose logs -f web     # o db, cloudflared

# Detener y volver a iniciar
docker compose down
docker compose up -d
```

Al encender el servidor todo arranca solo. La excepción: si detuviste los servicios con `docker compose stop` o `down`, hay que volver a ejecutar `docker compose up -d`.

Para actualizar la imagen del túnel: `docker compose pull cloudflared && docker compose up -d`.

**Respaldar** (manual): `scripts/respaldar.sh <carpeta>` crea `golden-FECHA.dump` y `golden-FECHA-media.tar`. Cópialos fuera del servidor y guarda `.env` aparte.

**Restaurar:** `scripts/importar.sh <carpeta>/golden-FECHA.dump <carpeta>/golden-FECHA-media.tar`.

### Si falla una migración

`web` se reinicia una y otra vez y el sitio no responde. Mira `docker compose logs web`. Para volver a la versión anterior: `git checkout <commit-anterior>`, restaura el respaldo previo con `scripts/importar.sh` y ejecuta `docker compose up -d --build`.

### Si la construcción falla por memoria

Se ve como `Killed`, `heap out of memory` o el código 137.

En las pruebas, la primera construcción llegó a ocupar unos 4 GB de memoria: en un servidor de 6 GB conviene tener intercambio activo antes de empezar.

1. Cierra lo que consuma memoria y detén el sitio mientras compila: `docker compose down`, luego `docker compose build web` y `docker compose up -d`.
2. Comprueba que haya al menos 4 GB de intercambio (`free -h`). Si no, créalo:

   ```bash
   sudo fallocate -l 4G /swapfile2
   sudo chmod 600 /swapfile2
   sudo mkswap /swapfile2
   sudo swapon /swapfile2
   echo '/swapfile2 none swap sw 0 0' | sudo tee -a /etc/fstab
   ```

## Estructura de carpetas

```
.
├── docker-compose.yml        Producción: base de datos, sitio y túnel
├── docker-compose.dev.yml    Solo PostgreSQL, para desarrollo
├── Dockerfile                Imagen de producción del sitio
├── docker/                   Arranque del contenedor y migraciones
├── scripts/                  Importar y respaldar la pila de producción
├── docs/
│   └── copias-de-seguridad.md  Plan de copias de seguridad (pendiente)
├── media/                    Imágenes subidas (MEDIA_DIR; no se versiona)
├── next.config.ts
├── test/                     Pruebas automáticas (pnpm test)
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
│   ├── seed/                 Contenido de ejemplo (pnpm seed) y textos legales
│   ├── instrumentation.ts    Al arrancar: valida el entorno e inicia las tareas programadas
│   ├── proxy.ts              Idioma de "/" y 404 localizado
│   ├── env.ts                Lectura y validación de variables de entorno
│   └── payload.config.ts     Configuración de Payload
└── .env.example              Plantilla de variables de entorno
```

`src/payload-types.ts` y `src/app/(payload)/admin/importMap.js` se generan con los scripts correspondientes. GraphQL está desactivado; solo se usa la API REST.

## Copias de seguridad

Hoy existe el respaldo **manual** (`scripts/respaldar.sh`). Los automáticos aún no están implementados; el plan está en [`docs/copias-de-seguridad.md`](docs/copias-de-seguridad.md).
