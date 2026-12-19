// Textos de la interfaz pública. Un diccionario tipado por idioma: si falta una clave en uno,
// TypeScript lo avisa. El contenido editable (nombres, descripciones...) viene del panel.

export const idiomas = ['es', 'en'] as const
export type Idioma = (typeof idiomas)[number]
export const idiomaPorDefecto: Idioma = 'es'

export const esIdioma = (valor: unknown): valor is Idioma =>
  typeof valor === 'string' && (idiomas as readonly string[]).includes(valor)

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
    unirmeAsunto: string
    patrocinarTitulo: string
    patrocinarTexto: string
    patrocinarBoton: string
    patrocinarAsunto: string
    verNiveles: string
    sinCorreo: string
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
    contactoSinCorreo: string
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
    unirmeTexto: 'Cuéntanos qué te interesa y qué área te llama la atención.',
    unirmeBoton: 'Escribir para unirme',
    unirmeAsunto: 'Quiero unirme al equipo',
    patrocinarTitulo: 'Quiero patrocinar',
    patrocinarTexto: 'Si tu empresa o tu negocio quiere apoyar al equipo, escríbenos y platicamos las opciones.',
    patrocinarBoton: 'Escribir para patrocinar',
    patrocinarAsunto: 'Quiero patrocinar al equipo',
    verNiveles: 'Ver niveles de patrocinio',
    sinCorreo: 'Pronto publicaremos un correo de contacto.',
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
    escribenos: 'Escríbenos a',
    contactoSinCorreo: 'Pronto publicaremos un correo de contacto.',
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
    unirmeTexto: 'Tell us what interests you and which area catches your eye.',
    unirmeBoton: 'Write to join',
    unirmeAsunto: 'I want to join the team',
    patrocinarTitulo: 'I want to sponsor',
    patrocinarTexto: 'If your company or business wants to support the team, write to us and we will go over the options.',
    patrocinarBoton: 'Write to sponsor',
    patrocinarAsunto: 'I want to sponsor the team',
    verNiveles: 'See sponsorship levels',
    sinCorreo: 'We will publish a contact email soon.',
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
    escribenos: 'Write to us at',
    contactoSinCorreo: 'We will publish a contact email soon.',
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
  herramientas: 'herramientas',
  patrocinadores: 'patrocinadores',
  robots: 'robots',
} as const
