// Textos de la interfaz pública. Un diccionario tipado por idioma: si falta una clave en uno,
// TypeScript lo avisa. El contenido editable (nombres, descripciones...) viene del panel.

export const idiomas = ['es', 'en'] as const
export type Idioma = (typeof idiomas)[number]
export const idiomaPorDefecto: Idioma = 'es'

export const esIdioma = (valor: unknown): valor is Idioma =>
  typeof valor === 'string' && (idiomas as readonly string[]).includes(valor)

/** Textos de los formularios Únete y Patrocínanos. */
export type Formularios = {
  avisoAbre: string
  avisoCasilla: string
  avisoEnlace: string
  correo: string
  correoAyuda: string
  enviar: string
  enviando: string
  errores: {
    caducado: string
    corto: string
    correo: string
    largo: string
    limite: string
    obligatorio: string
    opcion: string
    privacidad: string
    rapido: string
    servidor: string
    token: string
  }
  exitoOtro: string
  exitoTexto: string
  exitoTitulo: string
  interesAunNoSe: string
  mensaje: string
  nombre: string
  obligatorio: string
  opcional: string
  resumenErrores: string
  unete: {
    interes: string
    interesAyuda: string
    intro: string
    mensaje: string
    mensajeAyuda: string
    metaDescripcion: string
    nombre: string
    privacidadMenores: string
    titulo: string
  }
  patrocinio: {
    contacto: string
    interes: string
    interesAyuda: string
    intro: string
    mensaje: string
    mensajeAyuda: string
    metaDescripcion: string
    organizacion: string
    sinPreferencia: string
    titulo: string
  }
}

export type Diccionario = {
  nav: {
    areas: string
    actividades: string
    herramientas: string
    inicio: string
    menu: string
    patrocinadores: string
    principal: string
    robots: string
    saltar: string
    todasHerramientas: string
  }
  idioma: { cambiar: string; es: string; en: string }
  comun: {
    abreEnOtraPestana: string
    costo: string
    fecha: string
    lugar: string
    verMapa: string
    volverAreas: string
    volverActividades: string
    volverRobots: string
    verTodasActividades: string
    verTodosPatrocinadores: string
    sinImagen: string
    galeria: string
  }
  vistaPrevia: { aviso: string; salir: string; etiqueta: string }
  inicio: {
    cifras: string
    divisiones: string
    divisionesIntro: string
    proximas: string
    patrocinadores: string
    quienesSomos: string
    verAreas: string
    verArea: string
    verPatrocinadores: string
    tituloMeta: string
  }
  cta: {
    titulo: string
    unirmeTitulo: string
    unirmeTexto: string
    unirmeBoton: string
    patrocinarTitulo: string
    patrocinarTexto: string
    patrocinarBoton: string
    verNiveles: string
  }
  areas: {
    titulo: string
    intro: string
    queHace: string
    vacio: string
    division: string
    metaDescripcion: string
  }
  actividades: {
    titulo: string
    intro: string
    proximas: string
    pasadas: string
    sinProximas: string
    sinActividades: string
    metaDescripcion: string
    hasta: string
  }
  patrocinadores: {
    titulo: string
    intro: string
    sinPatrocinadores: string
    sitioWeb: string
    facebook: string
    instagram: string
    telefono: string
    patrocinanos: string
    patrocinanosIntro: string
    beneficios: string
    sinBeneficios: string
    escribenos: string
    botonFormulario: string
    metaDescripcion: string
  }
  robots: {
    titulo: string
    intro: string
    temporada: string
    juego: string
    resultados: string
    premios: string
    sinRobots: string
    otrosRobots: string
    especificaciones: string
    sinTemporadas: string
    video: string
    metaDescripcion: string
  }
  video: {
    cargar: string
    aviso: string
    abrirEn: string
    abrir: string
    titulo: string
  }
  herramientas: {
    titulo: string
    intro: string
    enDesarrollo: string
    disponible: string
    abrir: string
    vacio: string
    metaDescripcion: string
  }
  pie: {
    contacto: string
    direccion: string
    redes: string
    derechos: string
    instagram: string
    facebook: string
    tiktok: string
    youtube: string
    verMapa: string
    enlaces: string
    unete: string
    patrocinanos: string
    privacidad: string
    terceros: string
    terminos: string
    cookies: string
  }
  formularios: Formularios
  privacidad: { titulo: string; intro: string; vacio: string; vacioContacto: string; metaDescripcion: string }
  legal: Record<'cookies' | 'terceros' | 'terminos', { titulo: string; intro: string; metaDescripcion: string }> & {
    vacio: string
    vacioContacto: string
  }
  noEncontrada: { titulo: string; texto: string; irInicio: string }
}

export const es: Diccionario = {
  nav: {
    areas: 'Áreas',
    actividades: 'Actividades',
    herramientas: 'Herramientas',
    inicio: 'Inicio',
    menu: 'Menú',
    patrocinadores: 'Patrocinadores',
    principal: 'Navegación principal',
    robots: 'Robots',
    saltar: 'Saltar al contenido',
    todasHerramientas: 'Ver todas las herramientas',
  },
  idioma: { cambiar: 'Idioma', es: 'Español', en: 'English' },
  comun: {
    abreEnOtraPestana: '(se abre en otra pestaña)',
    costo: 'Costo',
    fecha: 'Fecha',
    lugar: 'Lugar',
    verMapa: 'Ver en el mapa',
    volverAreas: 'Todas las áreas',
    volverActividades: 'Todas las actividades',
    volverRobots: 'Todos los robots',
    verTodasActividades: 'Ver todas las actividades',
    verTodosPatrocinadores: 'Ver todos los patrocinadores',
    sinImagen: 'Sin imagen',
    galeria: 'Galería',
  },
  vistaPrevia: {
    aviso: 'Vista previa: estás viendo el borrador más reciente. Los visitantes no lo ven.',
    salir: 'Salir de la vista previa',
    etiqueta: 'Vista previa',
  },
  inicio: {
    cifras: 'El equipo en cifras',
    divisiones: 'Cómo nos organizamos',
    divisionesIntro: 'Las áreas del equipo se agrupan por división.',
    proximas: 'Próximas actividades',
    patrocinadores: 'Quienes nos apoyan',
    quienesSomos: 'Quiénes somos',
    verAreas: 'Ver todas las áreas',
    verArea: 'Conocer el área',
    verPatrocinadores: 'Ver todos los patrocinadores',
    tituloMeta: 'Inicio',
  },
  cta: {
    titulo: 'Súmate al equipo',
    unirmeTitulo: 'Quiero unirme',
    unirmeTexto: 'Cuéntanos qué te interesa y qué área te llama la atención con un breve formulario.',
    unirmeBoton: 'Quiero unirme',
    patrocinarTitulo: 'Quiero patrocinar',
    patrocinarTexto: 'Si tu empresa o tu negocio quiere apoyar al equipo, cuéntanos en un breve formulario y platicamos las opciones.',
    patrocinarBoton: 'Quiero patrocinar',
    verNiveles: 'Ver niveles de patrocinio',
  },
  areas: {
    titulo: 'Áreas',
    intro: 'Estas son las áreas de trabajo del equipo, agrupadas por división.',
    queHace: 'Qué hace esta área',
    vacio: 'Todavía no hay áreas publicadas.',
    division: 'División',
    metaDescripcion: 'Las áreas de trabajo del equipo, agrupadas por división.',
  },
  actividades: {
    titulo: 'Actividades',
    intro: 'Eventos y actividades del equipo. Las fechas y horas son de Torreón.',
    proximas: 'Próximas',
    pasadas: 'Anteriores',
    sinProximas: 'No hay actividades próximas por ahora. Vuelve pronto o síguenos en redes sociales.',
    sinActividades: 'Todavía no hay actividades publicadas.',
    metaDescripcion: 'Próximas actividades del equipo y actividades anteriores.',
    hasta: 'al',
  },
  patrocinadores: {
    titulo: 'Patrocinadores',
    intro: 'Gracias a quienes apoyan el trabajo del equipo.',
    sinPatrocinadores: 'Todavía no hay patrocinadores publicados.',
    sitioWeb: 'Sitio web',
    facebook: 'Facebook',
    instagram: 'Instagram',
    telefono: 'Teléfono',
    patrocinanos: 'Patrocínanos',
    patrocinanosIntro: 'Niveles de patrocinio y lo que incluye cada uno.',
    beneficios: 'Incluye',
    sinBeneficios: 'Escríbenos para conocer lo que incluye este nivel.',
    escribenos: 'También puedes escribir a',
    botonFormulario: 'Quiero patrocinar',
    metaDescripcion: 'Patrocinadores del equipo y cómo apoyar su trabajo.',
  },
  robots: {
    titulo: 'Robots',
    intro: 'Las temporadas del equipo, con sus resultados, premios y robots.',
    temporada: 'Temporada',
    juego: 'Juego',
    resultados: 'Resultados',
    premios: 'Premios',
    sinRobots: 'Esta temporada todavía no tiene robots publicados.',
    otrosRobots: 'Otros robots',
    especificaciones: 'Especificaciones',
    sinTemporadas: 'Todavía no hay temporadas publicadas.',
    video: 'Video',
    metaDescripcion: 'Temporadas del equipo, con resultados, premios y robots.',
  },
  video: {
    cargar: 'Cargar video',
    aviso: 'El video se carga desde YouTube solo si lo pides. Al cargarlo, YouTube puede guardar datos de tu visita.',
    abrirEn: 'Abrir en YouTube',
    abrir: 'Ver el video',
    titulo: 'Video del robot',
  },
  herramientas: {
    titulo: 'Herramientas',
    intro: 'Herramientas que hace el equipo.',
    enDesarrollo: 'En desarrollo',
    disponible: 'Disponible',
    abrir: 'Abrir herramienta',
    vacio: 'Todavía no hay herramientas publicadas.',
    metaDescripcion: 'Herramientas que desarrolla el equipo.',
  },
  pie: {
    contacto: 'Contacto',
    direccion: 'Dirección',
    redes: 'Redes sociales',
    derechos: 'Todos los derechos reservados.',
    instagram: 'Instagram',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    verMapa: 'Ver en el mapa',
    enlaces: 'Participa',
    unete: 'Únete al equipo',
    patrocinanos: 'Patrocínanos',
    privacidad: 'Aviso de privacidad',
    terminos: 'Términos de uso',
    terceros: 'Servicios de terceros',
    cookies: 'Cookies',
  },
  formularios: {
    avisoAbre: '(se abre en otra pestaña)',
    avisoCasilla: 'He leído el',
    avisoEnlace: 'aviso de privacidad',
    correo: 'Correo electrónico',
    correoAyuda: 'Solo lo usaremos para responderte.',
    enviar: 'Enviar mensaje',
    enviando: 'Enviando…',
    errores: {
      caducado: 'El formulario estuvo abierto demasiado tiempo. Espera unos segundos e inténtalo de nuevo; no perdiste lo que escribiste.',
      corto: 'Escribe un poco más (al menos 10 caracteres).',
      correo: 'Escribe un correo válido, por ejemplo nombre@ejemplo.com.',
      largo: 'Es demasiado largo. Acórtalo.',
      limite: 'Se enviaron demasiados mensajes desde esta conexión. Inténtalo de nuevo más tarde.',
      obligatorio: 'Este campo es obligatorio.',
      opcion: 'Elige una de las opciones de la lista.',
      privacidad: 'Debes confirmar que leíste el aviso de privacidad.',
      rapido: 'Enviaste el formulario muy rápido. Espera unos segundos e inténtalo de nuevo.',
      servidor: 'No pudimos guardar tu mensaje. Inténtalo de nuevo en unos minutos.',
      token: 'No pudimos comprobar el formulario. Inténtalo de nuevo; no perdiste lo que escribiste.',
    },
    exitoOtro: 'Enviar otro mensaje',
    exitoTexto: 'Recibimos tu mensaje. El equipo lo revisará y te responderá al correo que escribiste.',
    exitoTitulo: 'Mensaje enviado',
    interesAunNoSe: 'Aún no lo sé',
    mensaje: 'Mensaje',
    nombre: 'Nombre',
    obligatorio: 'obligatorio',
    opcional: 'opcional',
    resumenErrores: 'Revisa estos campos para poder enviar el mensaje:',
    unete: {
      interes: 'Área de interés',
      interesAyuda: 'Si no estás seguro, elige "Aún no lo sé"; te ayudamos a decidir.',
      intro: 'Cuéntanos quién eres y qué te interesa. Solo te pedimos lo necesario.',
      mensaje: 'Mensaje',
      mensajeAyuda: 'Por ejemplo, qué te gustaría aprender o aportar al equipo.',
      metaDescripcion: 'Escríbenos para unirte al equipo.',
      nombre: 'Tu nombre',
      privacidadMenores: 'Si eres menor de edad, cuéntalo en tu mensaje y pide a tu mamá, papá o tutor que lo revise contigo. No escribas teléfonos, escuela ni domicilio.',
      titulo: 'Únete al equipo',
    },
    patrocinio: {
      contacto: 'Nombre de la persona de contacto',
      interes: 'Nivel de interés',
      interesAyuda: 'Si aún no lo sabes, déjalo sin elegir.',
      intro: 'Cuéntanos de tu empresa u organización y cómo te gustaría apoyar al equipo.',
      mensaje: 'Mensaje',
      mensajeAyuda: 'Por ejemplo, cómo te gustaría apoyar o qué dudas tienes.',
      metaDescripcion: 'Escríbenos para patrocinar al equipo.',
      organizacion: 'Empresa u organización',
      sinPreferencia: 'Aún no lo sé',
      titulo: 'Patrocina al equipo',
    },
  },
  privacidad: {
    titulo: 'Aviso de privacidad',
    intro: 'Cómo tratamos los datos que nos envías en los formularios.',
    vacio: 'El equipo todavía no ha publicado su aviso de privacidad.',
    vacioContacto: 'Si tienes dudas sobre tus datos, escribe al correo de contacto del equipo:',
    metaDescripcion: 'Aviso de privacidad del sitio del equipo.',
  },
  legal: {
    terminos: {
      titulo: 'Términos de uso',
      intro: 'Las reglas para usar este sitio.',
      metaDescripcion: 'Términos de uso del sitio del equipo.',
    },
    terceros: {
      titulo: 'Servicios de terceros',
      intro: 'Qué empresas intervienen en el sitio y qué datos pueden ver.',
      metaDescripcion: 'Servicios de terceros que usa el sitio del equipo.',
    },
    cookies: {
      titulo: 'Cookies',
      intro: 'Qué se guarda en tu navegador y para qué.',
      metaDescripcion: 'Uso de cookies en el sitio del equipo.',
    },
    vacio: 'El equipo todavía no ha publicado este texto.',
    vacioContacto: 'Si tienes dudas, escribe al correo de contacto del equipo:',
  },
  noEncontrada: {
    titulo: 'No encontramos esa página',
    texto: 'La dirección puede estar mal escrita o la página ya no existe.',
    irInicio: 'Ir al inicio',
  },
}

export const en: Diccionario = {
  nav: {
    areas: 'Areas',
    actividades: 'Activities',
    herramientas: 'Tools',
    inicio: 'Home',
    menu: 'Menu',
    patrocinadores: 'Sponsors',
    principal: 'Main navigation',
    robots: 'Robots',
    saltar: 'Skip to content',
    todasHerramientas: 'See all tools',
  },
  idioma: { cambiar: 'Language', es: 'Español', en: 'English' },
  comun: {
    abreEnOtraPestana: '(opens in a new tab)',
    costo: 'Cost',
    fecha: 'Date',
    lugar: 'Place',
    verMapa: 'View on the map',
    volverAreas: 'All areas',
    volverActividades: 'All activities',
    volverRobots: 'All robots',
    verTodasActividades: 'See all activities',
    verTodosPatrocinadores: 'See all sponsors',
    sinImagen: 'No image',
    galeria: 'Gallery',
  },
  vistaPrevia: {
    aviso: 'Preview: you are seeing the latest draft. Visitors cannot see it.',
    salir: 'Exit preview',
    etiqueta: 'Preview',
  },
  inicio: {
    cifras: 'The team in numbers',
    divisiones: 'How we are organized',
    divisionesIntro: 'The team’s areas are grouped by division.',
    proximas: 'Upcoming activities',
    patrocinadores: 'Who supports us',
    quienesSomos: 'About us',
    verAreas: 'See all areas',
    verArea: 'Learn about the area',
    verPatrocinadores: 'See all sponsors',
    tituloMeta: 'Home',
  },
  cta: {
    titulo: 'Join the team',
    unirmeTitulo: 'I want to join',
    unirmeTexto: 'Tell us what interests you and which area catches your eye with a short form.',
    unirmeBoton: 'I want to join',
    patrocinarTitulo: 'I want to sponsor',
    patrocinarTexto: 'If your company or business wants to support the team, tell us in a short form and we will go over the options.',
    patrocinarBoton: 'I want to sponsor',
    verNiveles: 'See sponsorship levels',
  },
  areas: {
    titulo: 'Areas',
    intro: 'These are the team’s working areas, grouped by division.',
    queHace: 'What this area does',
    vacio: 'There are no published areas yet.',
    division: 'Division',
    metaDescripcion: 'The team’s working areas, grouped by division.',
  },
  actividades: {
    titulo: 'Activities',
    intro: 'Team events and activities. Dates and times are in Torreón time.',
    proximas: 'Upcoming',
    pasadas: 'Past',
    sinProximas: 'There are no upcoming activities right now. Check back soon or follow us on social media.',
    sinActividades: 'There are no published activities yet.',
    metaDescripcion: 'Upcoming team activities and past ones.',
    hasta: 'to',
  },
  patrocinadores: {
    titulo: 'Sponsors',
    intro: 'Thank you to everyone who supports the team’s work.',
    sinPatrocinadores: 'There are no published sponsors yet.',
    sitioWeb: 'Website',
    facebook: 'Facebook',
    instagram: 'Instagram',
    telefono: 'Phone',
    patrocinanos: 'Sponsor us',
    patrocinanosIntro: 'Sponsorship levels and what each one includes.',
    beneficios: 'Includes',
    sinBeneficios: 'Write to us to learn what this level includes.',
    escribenos: 'You can also write to',
    botonFormulario: 'I want to sponsor',
    metaDescripcion: 'The team’s sponsors and how to support its work.',
  },
  robots: {
    titulo: 'Robots',
    intro: 'The team’s seasons, with their results, awards and robots.',
    temporada: 'Season',
    juego: 'Game',
    resultados: 'Results',
    premios: 'Awards',
    sinRobots: 'This season has no published robots yet.',
    otrosRobots: 'Other robots',
    especificaciones: 'Specifications',
    sinTemporadas: 'There are no published seasons yet.',
    video: 'Video',
    metaDescripcion: 'The team’s seasons, with results, awards and robots.',
  },
  video: {
    cargar: 'Load video',
    aviso: 'The video loads from YouTube only if you ask for it. Once loaded, YouTube may store data about your visit.',
    abrirEn: 'Open on YouTube',
    abrir: 'Watch the video',
    titulo: 'Robot video',
  },
  herramientas: {
    titulo: 'Tools',
    intro: 'Tools built by the team.',
    enDesarrollo: 'In development',
    disponible: 'Available',
    abrir: 'Open tool',
    vacio: 'There are no published tools yet.',
    metaDescripcion: 'Tools developed by the team.',
  },
  pie: {
    contacto: 'Contact',
    direccion: 'Address',
    redes: 'Social media',
    derechos: 'All rights reserved.',
    instagram: 'Instagram',
    facebook: 'Facebook',
    tiktok: 'TikTok',
    youtube: 'YouTube',
    verMapa: 'View on the map',
    enlaces: 'Get involved',
    unete: 'Join the team',
    patrocinanos: 'Sponsor us',
    privacidad: 'Privacy notice',
    terminos: 'Terms of use',
    terceros: 'Third-party services',
    cookies: 'Cookies',
  },
  formularios: {
    avisoAbre: '(opens in a new tab)',
    avisoCasilla: 'I have read the',
    avisoEnlace: 'privacy notice',
    correo: 'Email',
    correoAyuda: 'We will only use it to reply to you.',
    enviar: 'Send message',
    enviando: 'Sending…',
    errores: {
      caducado: 'The form was open for too long. Wait a few seconds and try again; what you wrote is still here.',
      corto: 'Write a little more (at least 10 characters).',
      correo: 'Enter a valid email, for example name@example.com.',
      largo: 'This is too long. Please shorten it.',
      limite: 'Too many messages were sent from this connection. Please try again later.',
      obligatorio: 'This field is required.',
      opcion: 'Choose one of the options in the list.',
      privacidad: 'You must confirm that you read the privacy notice.',
      rapido: 'The form was sent very quickly. Wait a few seconds and try again.',
      servidor: 'We could not save your message. Please try again in a few minutes.',
      token: 'We could not verify the form. Please try again; what you wrote is still here.',
    },
    exitoOtro: 'Send another message',
    exitoTexto: 'We received your message. The team will review it and reply to the email you gave us.',
    exitoTitulo: 'Message sent',
    interesAunNoSe: 'I am not sure yet',
    mensaje: 'Message',
    nombre: 'Name',
    obligatorio: 'required',
    opcional: 'optional',
    resumenErrores: 'Please check these fields so the message can be sent:',
    unete: {
      interes: 'Area of interest',
      interesAyuda: 'If you are not sure, choose "I am not sure yet"; we will help you decide.',
      intro: 'Tell us who you are and what interests you. We only ask for what we need.',
      mensaje: 'Message',
      mensajeAyuda: 'For example, what you would like to learn or contribute to the team.',
      metaDescripcion: 'Write to us to join the team.',
      nombre: 'Your name',
      privacidadMenores: 'If you are under 18, say so in your message and ask a parent or guardian to go over it with you. Do not write phone numbers, school or home address.',
      titulo: 'Join the team',
    },
    patrocinio: {
      contacto: 'Contact person name',
      interes: 'Level of interest',
      interesAyuda: 'If you do not know yet, leave it unselected.',
      intro: 'Tell us about your company or organisation and how you would like to support the team.',
      mensaje: 'Message',
      mensajeAyuda: 'For example, how you would like to help or what questions you have.',
      metaDescripcion: 'Write to us to sponsor the team.',
      organizacion: 'Company or organisation',
      sinPreferencia: 'I am not sure yet',
      titulo: 'Sponsor the team',
    },
  },
  privacidad: {
    titulo: 'Privacy notice',
    intro: 'How we handle the data you send us in the forms.',
    vacio: 'The team has not published its privacy notice yet.',
    vacioContacto: 'If you have questions about your data, write to the team contact email:',
    metaDescripcion: 'Privacy notice of the team website.',
  },
  legal: {
    terminos: {
      titulo: 'Terms of use',
      intro: 'The rules for using this site.',
      metaDescripcion: 'Terms of use of the team’s site.',
    },
    terceros: {
      titulo: 'Third-party services',
      intro: 'Which companies take part in the site and what data they can see.',
      metaDescripcion: 'Third-party services used by the team’s site.',
    },
    cookies: {
      titulo: 'Cookies',
      intro: 'What is stored in your browser and why.',
      metaDescripcion: 'Use of cookies on the team’s site.',
    },
    vacio: 'The team has not published this text yet.',
    vacioContacto: 'If you have questions, write to the team’s contact email:',
  },
  noEncontrada: {
    titulo: 'We could not find that page',
    texto: 'The address may be misspelled or the page no longer exists.',
    irInicio: 'Go to the home page',
  },
}

export const diccionarios: Record<Idioma, Diccionario> = { es, en }
export const textos = (idioma: Idioma): Diccionario => diccionarios[idioma]

/** Segmentos de ruta (iguales en los dos idiomas). */
export const rutas = {
  actividades: 'actividades',
  areas: 'areas',
  cookies: 'cookies',
  herramientas: 'herramientas',
  patrocinadores: 'patrocinadores',
  patrocinanos: 'patrocinanos',
  privacidad: 'privacidad',
  robots: 'robots',
  terceros: 'terceros',
  terminos: 'terminos',
  unete: 'unete',
} as const
