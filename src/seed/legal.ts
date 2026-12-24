// Textos legales iniciales. El equipo debe revisarlos y puede cambiarlos en el panel
// (Configuración, pestañas «Legal» y «Privacidad»). La migración "acceso_y_legal" copia los de
// Legal donde estén vacíos; el aviso de privacidad de aquí solo lo usa el contenido de ejemplo.

import { documentoEnriquecido as doc } from './lexical'

const correo = 'first@bateil.edu.mx'

// ---- Términos de uso ---------------------------------------------------------------------------

export const terminosEs = doc([
  'Estos términos aplican al sitio web del equipo Golden Yellow Experience 8291. Al usarlo aceptas lo que aquí se describe.',
  { h2: 'Quién es responsable' },
  `El equipo Golden Yellow Experience 8291 del Colegio BATEIL, Calz. Cuauhtémoc 1480 Sur, Eduardo Guerra, 27280 Torreón, Coahuila, México. Contacto: ${correo}.`,
  { h2: 'Para qué sirve el sitio' },
  'El sitio informa sobre el equipo, sus actividades, sus robots y sus patrocinadores, y permite escribirnos para unirse o para patrocinar. Puedes consultarlo libremente para fines personales, educativos e informativos.',
  'No está permitido intentar entrar al panel de administración sin autorización, enviar contenido ofensivo o publicidad por los formularios, ni usar el sitio de forma que lo dañe o impida que otras personas lo usen.',
  { h2: 'Contenido del equipo' },
  `Los textos, fotografías, logotipos y diseños propios del sitio pertenecen al equipo o se publican con permiso de sus autores. Puedes compartir enlaces y citar fragmentos mencionando la fuente. Para otros usos, escribe a ${correo}. Los logotipos y nombres de los patrocinadores pertenecen a sus dueños.`,
  `Si apareces en una fotografía y quieres que se retire, escríbenos a ${correo}.`,
  { h2: 'Marcas de FIRST' },
  'FIRST y FIRST Robotics Competition son marcas de For Inspiration and Recognition of Science and Technology (FIRST). Somos un equipo participante: este no es un sitio oficial de FIRST, el equipo no habla en nombre de FIRST y lo que se publica aquí no representa la postura de FIRST.',
  { h2: 'Enlaces externos' },
  'El sitio enlaza a páginas de otras organizaciones, como redes sociales, mapas, videos y patrocinadores. No controlamos esas páginas ni respondemos por su contenido; cada una tiene sus propios términos y políticas.',
  { h2: 'Disponibilidad y exactitud' },
  'Procuramos que la información sea correcta y esté al día, pero puede contener errores o cambiar sin aviso (por ejemplo, fechas de actividades). El sitio puede dejar de estar disponible temporalmente.',
  { h2: 'Cambios' },
  'Podemos actualizar estos términos. La versión vigente es la publicada en esta página.',
  { h2: 'Legislación aplicable' },
  'Estos términos se rigen por las leyes de México.',
])

export const terminosEn = doc([
  'These terms apply to the website of team Golden Yellow Experience 8291. By using it you accept what is described here.',
  { h2: 'Who is responsible' },
  `Team Golden Yellow Experience 8291 of Colegio BATEIL, Calz. Cuauhtémoc 1480 Sur, Eduardo Guerra, 27280 Torreón, Coahuila, Mexico. Contact: ${correo}.`,
  { h2: 'What the site is for' },
  'The site tells you about the team, its activities, robots and sponsors, and lets you write to us to join or to sponsor. You may browse it freely for personal, educational and informational purposes.',
  'You may not try to enter the administration panel without permission, send offensive content or advertising through the forms, or use the site in a way that damages it or keeps others from using it.',
  { h2: 'Team content' },
  `The texts, photographs, logos and designs made for the site belong to the team or are published with their authors’ permission. You may share links and quote short passages crediting the source. For other uses, write to ${correo}. Sponsor names and logos belong to their owners.`,
  `If you appear in a photograph and want it removed, write to us at ${correo}.`,
  { h2: 'FIRST trademarks' },
  'FIRST and FIRST Robotics Competition are trademarks of For Inspiration and Recognition of Science and Technology (FIRST). We are a participating team: this is not an official FIRST website, the team does not speak on behalf of FIRST, and what is published here does not represent FIRST’s position.',
  { h2: 'External links' },
  'The site links to pages run by others, such as social networks, maps, videos and sponsors. We do not control those pages and are not responsible for their content; each has its own terms and policies.',
  { h2: 'Availability and accuracy' },
  'We try to keep the information correct and up to date, but it may contain mistakes or change without notice (for example, activity dates). The site may be temporarily unavailable.',
  { h2: 'Changes' },
  'We may update these terms. The version in force is the one published on this page.',
  { h2: 'Governing law' },
  'These terms are governed by the laws of Mexico. The Spanish version prevails if the two differ.',
])

// ---- Servicios de terceros ---------------------------------------------------------------------

const politicaGoogle = 'https://policies.google.com/privacy'
const politicaCloudflare = 'https://www.cloudflare.com/privacypolicy/'

export const tercerosEs = doc([
  'Para funcionar, el sitio y su panel de administración usan servicios de otras empresas. Aquí se explica qué datos puede ver cada una. Cada empresa trata esos datos según su propia política.',
  { h2: 'Cloudflare' },
  `Todas las visitas pasan por la red y el túnel de Cloudflare, que protege y entrega el sitio. Cloudflare ve la dirección IP, el navegador, las páginas pedidas y el contenido que viaja entre tu dispositivo y el sitio, incluido lo que envías en los formularios. Con Cloudflare Web Analytics, cuando está activado, contamos visitas y medimos la velocidad de las páginas públicas sin cookies y sin identificar a las personas. [Política de privacidad de Cloudflare](${politicaCloudflare}).`,
  { h2: 'Google (inicio de sesión del panel)' },
  `Solo para las personas del equipo que entran al panel con «Entrar con Google». Google sabe que esa cuenta se usó en este sitio y nos entrega su correo, un identificador de la cuenta y si el correo está verificado. No recibimos la contraseña de Google. [Política de privacidad de Google](${politicaGoogle}).`,
  { h2: 'Gmail (correos del panel)' },
  `Los avisos del panel (seguridad, revisión de contenido, resúmenes y cambio de contraseña) se envían con Gmail, de Google. Google ve el destinatario, el asunto y el contenido de esos correos. Los mensajes de los formularios públicos no se envían por correo. [Política de privacidad de Google](${politicaGoogle}).`,
  { h2: 'YouTube (videos)' },
  `Algunas páginas tienen videos de YouTube. No se carga nada de YouTube hasta que pulsas para verlo, y se usa el dominio sin cookies (youtube-nocookie.com). Al reproducirlo, Google ve tu dirección IP, tu navegador y qué video ves, y puede guardar datos en tu navegador. [Política de privacidad de Google](${politicaGoogle}).`,
  { h2: 'Redes sociales y mapas enlazados' },
  'El sitio solo enlaza a ellas: no reciben datos tuyos hasta que sigues el enlace. Desde ese momento aplican sus políticas.',
  {
    lista: [
      '[Instagram](https://privacycenter.instagram.com/policy)',
      '[Facebook](https://www.facebook.com/privacy/policy/)',
      '[TikTok](https://www.tiktok.com/legal/privacy-policy)',
      `[YouTube y Google Maps](${politicaGoogle})`,
    ],
  },
])

export const tercerosEn = doc([
  'To work, the site and its administration panel use services from other companies. This page explains what data each one can see. Each company handles that data under its own policy.',
  { h2: 'Cloudflare' },
  `Every visit goes through Cloudflare’s network and tunnel, which protect and deliver the site. Cloudflare sees the IP address, the browser, the pages requested and the content travelling between your device and the site, including what you send in the forms. With Cloudflare Web Analytics, when enabled, we count visits and measure the speed of public pages without cookies and without identifying people. [Cloudflare privacy policy](${politicaCloudflare}).`,
  { h2: 'Google (panel sign-in)' },
  `Only for team members who enter the panel with “Sign in with Google”. Google knows that account was used on this site and gives us its email, an account identifier and whether the email is verified. We never receive the Google password. [Google privacy policy](${politicaGoogle}).`,
  { h2: 'Gmail (panel email)' },
  `Panel notices (security, content review, summaries and password reset) are sent with Google’s Gmail. Google sees the recipient, the subject and the content of those emails. Messages from the public forms are not sent by email. [Google privacy policy](${politicaGoogle}).`,
  { h2: 'YouTube (videos)' },
  `Some pages have YouTube videos. Nothing is loaded from YouTube until you press to watch, and the no-cookie domain (youtube-nocookie.com) is used. When you play one, Google sees your IP address, your browser and which video you watch, and may store data in your browser. [Google privacy policy](${politicaGoogle}).`,
  { h2: 'Linked social networks and maps' },
  'The site only links to them: they receive nothing about you until you follow the link. From then on their policies apply.',
  {
    lista: [
      '[Instagram](https://privacycenter.instagram.com/policy)',
      '[Facebook](https://www.facebook.com/privacy/policy/)',
      '[TikTok](https://www.tiktok.com/legal/privacy-policy)',
      `[YouTube and Google Maps](${politicaGoogle})`,
    ],
  },
])

// ---- Cookies -----------------------------------------------------------------------------------

export const cookiesEs = doc([
  'Una cookie es un dato pequeño que un sitio guarda en tu navegador. Este sitio no usa cookies de publicidad ni de seguimiento.',
  { h2: 'Páginas públicas' },
  'Visitar las páginas públicas no crea ninguna cookie. La única excepción depende de ti: si eliges un idioma con el selector, se guarda la cookie «idioma» durante un año para recordar tu elección.',
  'La medición de visitas (Cloudflare Web Analytics), cuando está activada, no usa cookies. Cloudflare, que protege el sitio, puede crear cookies técnicas de seguridad si detecta tráfico sospechoso.',
  'Si reproduces un video de YouTube, YouTube puede guardar datos en tu navegador; no carga nada antes de que lo pidas.',
  { h2: 'Panel de administración (solo el equipo)' },
  {
    lista: [
      'Sesión (payload-token): mantiene la sesión iniciada. Dura hasta 8 horas y se borra al cerrar sesión.',
      'Dispositivo (payload-dispositivo): un valor aleatorio para reconocer el navegador y avisarte por correo si alguien entra desde otro. Dura hasta 400 días desde el último inicio de sesión.',
      'Inicio con Google (yellow-google): temporal, protege el proceso de entrar con Google. Dura 10 minutos como máximo.',
      'Preferencias del panel (como el idioma y el tema): las crea el panel si cambias esas opciones.',
      'Vista previa de borradores (__prerender_bypass): solo cuando alguien del equipo usa la vista previa. Se borra al salir de ella o al cerrar el navegador.',
    ],
  },
  { h2: 'Cómo controlarlas' },
  'Puedes borrarlas o bloquearlas desde los ajustes de tu navegador. Las páginas públicas funcionan igual sin cookies; el panel necesita la de sesión.',
])

export const cookiesEn = doc([
  'A cookie is a small piece of data a site stores in your browser. This site does not use advertising or tracking cookies.',
  { h2: 'Public pages' },
  'Visiting the public pages creates no cookie. The only exception depends on you: if you pick a language with the switcher, the “idioma” cookie is stored for one year to remember your choice.',
  'Visit measurement (Cloudflare Web Analytics), when enabled, uses no cookies. Cloudflare, which protects the site, may create technical security cookies if it detects suspicious traffic.',
  'If you play a YouTube video, YouTube may store data in your browser; it loads nothing before you ask.',
  { h2: 'Administration panel (team only)' },
  {
    lista: [
      'Session (payload-token): keeps you signed in. Lasts up to 8 hours and is removed when you sign out.',
      'Device (payload-dispositivo): a random value to recognise the browser and email you if someone signs in from another one. Lasts up to 400 days since the last sign-in.',
      'Google sign-in (yellow-google): temporary, protects the Google sign-in process. Lasts 10 minutes at most.',
      'Panel preferences (such as language and theme): created by the panel if you change those options.',
      'Draft preview (__prerender_bypass): only when a team member uses the preview. Removed on leaving it or closing the browser.',
    ],
  },
  { h2: 'How to control them' },
  'You can delete or block them in your browser settings. The public pages work the same without cookies; the panel needs the session one.',
])

// ---- Aviso de privacidad (versión actualizada) ---------------------------------------------------

export const avisoPrivacidadActualEs = doc([
  { h2: 'Responsable' },
  `El equipo Golden Yellow Experience 8291 del Colegio BATEIL, Calz. Cuauhtémoc 1480 Sur, Eduardo Guerra, 27280 Torreón, Coahuila, México, es responsable de los datos personales que se tratan en este sitio. Contacto: ${correo}.`,
  { h2: 'Datos de los formularios' },
  'Los formularios Únete y Patrocínanos piden nombre, correo electrónico, mensaje y, de forma opcional, un área o nivel de interés (y en Patrocínanos, la empresa u organización). No piden teléfono, edad, escuela ni domicilio.',
  'Los usamos solo para leer tu mensaje y responderte. Se guardan en el panel del sitio, donde los leen administradores y editores del equipo, y se eliminan a más tardar un año después de recibirlos.',
  { h2: 'Cuentas del panel' },
  'Para las personas del equipo que tienen cuenta guardamos su nombre, correo y rol y, si usan Google, un identificador de su cuenta de Google. Para proteger las cuentas llevamos un registro de actividad: inicios de sesión y cierres, intentos fallidos, bloqueos, accesos denegados y cambios de contenido y de usuarios, con la fecha, la dirección IP cuando se conoce, y el navegador y sistema aproximados. También recordamos los dispositivos desde los que entra cada cuenta, para avisar por correo de uno nuevo.',
  'El registro de actividad solo lo consultan los administradores, que además reciben un resumen semanal. Los registros se eliminan a los 180 días y los dispositivos que no se usan en 180 días se olvidan.',
  { h2: 'Métricas de visitas' },
  'Podemos usar Cloudflare Web Analytics para contar visitas y medir la velocidad de las páginas públicas. No usa cookies ni crea perfiles de las personas.',
  { h2: 'Con quién se comparten' },
  'No vendemos ni compartimos tus datos con terceros para sus propios fines. Proveedores como Cloudflare (red del sitio y métricas) y Google (inicio de sesión y correos del panel) los tratan para prestar el servicio; puedes ver el detalle en la página «Servicios de terceros».',
  { h2: 'Menores de edad' },
  'Si eres menor de edad, pide a tu mamá, papá o tutor que revise contigo lo que vas a enviar. Ellos pueden pedir en cualquier momento que borremos los datos.',
  { h2: 'Tus derechos' },
  `Puedes pedir consultar, corregir o eliminar tus datos, u oponerte a su uso, escribiendo a ${correo}.`,
  { h2: 'Cookies' },
  'Visitar las páginas públicas no crea cookies; solo se guarda la de idioma si usas el selector. El panel usa las necesarias para la sesión y la seguridad. El detalle está en la página «Cookies».',
  { h2: 'Cambios' },
  'Los cambios a este aviso se publican en esta página.',
])

export const avisoPrivacidadActualEn = doc([
  { h2: 'Who is responsible' },
  `Team Golden Yellow Experience 8291 of Colegio BATEIL, Calz. Cuauhtémoc 1480 Sur, Eduardo Guerra, 27280 Torreón, Coahuila, Mexico, is responsible for the personal data handled on this site. Contact: ${correo}.`,
  { h2: 'Data from the forms' },
  'The Join and Sponsor forms ask for a name, an email address, a message and, optionally, an area or level of interest (and, for Sponsor, the company or organisation). They do not ask for a phone number, age, school or home address.',
  'We use them only to read your message and reply. They are stored in the site panel, where team administrators and editors read them, and are deleted no later than one year after we receive them.',
  { h2: 'Panel accounts' },
  'For team members with an account we keep their name, email and role and, if they use Google, an identifier of their Google account. To protect the accounts we keep an activity log: sign-ins and sign-outs, failed attempts, lockouts, denied access and changes to content and users, with the date, the IP address when known, and the approximate browser and system. We also remember the devices each account signs in from, to email a notice about a new one.',
  'Only administrators can read the activity log, and they also receive a weekly summary. Log entries are deleted after 180 days and devices unused for 180 days are forgotten.',
  { h2: 'Visit metrics' },
  'We may use Cloudflare Web Analytics to count visits and measure the speed of public pages. It uses no cookies and does not profile people.',
  { h2: 'Who we share it with' },
  'We do not sell or share your data with third parties for their own purposes. Providers such as Cloudflare (site network and metrics) and Google (panel sign-in and email) process it to provide the service; see the “Third-party services” page for details.',
  { h2: 'Minors' },
  'If you are under 18, ask a parent or guardian to go over what you are about to send. They can ask us to delete the data at any time.',
  { h2: 'Your rights' },
  `You can ask to see, correct or delete your data, or object to its use, by writing to ${correo}.`,
  { h2: 'Cookies' },
  'Visiting the public pages creates no cookies; only the language one is stored if you use the switcher. The panel uses those needed for the session and security. See the “Cookies” page for details.',
  { h2: 'Changes' },
  'Changes to this notice are published on this page.',
])

export const textosLegales = {
  en: { cookies: cookiesEn, serviciosTerceros: tercerosEn, terminosUso: terminosEn },
  es: { cookies: cookiesEs, serviciosTerceros: tercerosEs, terminosUso: terminosEs },
} as const
