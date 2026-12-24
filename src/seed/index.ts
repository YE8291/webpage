// Contenido de ejemplo para el panel. Se ejecuta con: pnpm seed
//
// - Solo funciona sobre una base de datos SIN contenido: si ya existe algo, se detiene sin cambiar nada.
// - Nunca crea ni modifica usuarios.
// - Todo se guarda en una sola transacción: si algo falla, no queda nada a medias (y se borran las imágenes).
// - Los datos son de relleno y están marcados como "de prueba" / "sample". No hay resultados, premios,
//   personas ni empresas reales.

import fs from 'fs/promises'
import path from 'path'
import {
  commitTransaction,
  createLocalReq,
  getPayload,
  initTransaction,
  killTransaction,
  type CollectionSlug,
  type Payload,
  type PayloadRequest,
} from 'payload'

import { inicioDelDia } from '../lib/fecha'
import config from '../payload.config'
import { crearImagen, type FormaImagen } from './imagenes'
import { avisoPrivacidadActualEn, avisoPrivacidadActualEs, textosLegales } from './legal'
import { textoEnriquecido } from './lexical'

const coleccionesDeContenido: CollectionSlug[] = [
  'media',
  'divisiones',
  'areas',
  'actividades',
  'niveles-patrocinio',
  'patrocinadores',
  'temporadas',
  'robots',
  'herramientas',
]

const DIA = 24 * 60 * 60 * 1000

async function hayContenido(payload: Payload): Promise<string[]> {
  const encontrado: string[] = []
  for (const slug of coleccionesDeContenido) {
    const { totalDocs } = await payload.count({ collection: slug, overrideAccess: true, trash: true })
    if (totalDocs > 0) encontrado.push(`${slug} (${totalDocs})`)
  }
  for (const slug of ['inicio', 'configuracion'] as const) {
    const datos = await payload.db.findGlobal({ slug, req: { payload } as PayloadRequest })
    if (datos && Object.keys(datos).length > 0) encontrado.push(`global ${slug}`)
  }
  return encontrado
}

async function sembrar() {
  const payload = await getPayload({ config })

  const existente = await hayContenido(payload)
  if (existente.length > 0) {
    console.error(
      `\nNo se hizo ningún cambio: la base de datos ya tiene contenido (${existente.join(', ')}).\n` +
        'El contenido de ejemplo solo se carga en una base de datos sin contenido.\n' +
        'Nothing was changed: the database already has content. Sample content is only loaded into an empty database.\n',
    )
    return 1
  }

  const req: PayloadRequest = await createLocalReq({}, payload)
  await initTransaction(req)
  const archivosCreados: string[] = []

  try {
    const base = { overrideAccess: true, req } as const

    const crearMedia = async (
      nombreArchivo: string,
      forma: FormaImagen,
      lineas: string[],
      alt: { en: string; es: string },
    ) => {
      const data = await crearImagen({ forma, lineas })
      const doc = await payload.create({
        ...base,
        collection: 'media',
        data: { alt: alt.es, aparecenPersonas: false },
        file: { data, mimetype: 'image/png', name: nombreArchivo, size: data.length },
        locale: 'es',
      })
      const nombres = [doc.filename, ...Object.values(doc.sizes ?? {}).map((s) => s?.filename)]
      for (const n of nombres) if (n) archivosCreados.push(n)
      await payload.update({
        ...base,
        collection: 'media',
        data: { alt: alt.en },
        id: doc.id,
        locale: 'en',
      })
      return doc.id
    }

    // ---- Imágenes de relleno -------------------------------------------------------------
    const imgHero = await crearMedia('ejemplo-portada.png', 'diagonales', ['Imagen de prueba', 'Sample image'], {
      en: 'Sample placeholder image with yellow and black shapes',
      es: 'Imagen de relleno de prueba con figuras amarillas y negras',
    })
    const imgArea = await crearMedia('ejemplo-area.png', 'cuadros', ['Área de prueba', 'Sample area'], {
      en: 'Sample placeholder image for an area',
      es: 'Imagen de relleno de prueba para un área',
    })
    const imgRobot = await crearMedia('ejemplo-robot.png', 'triangulos', ['Robot de prueba', 'Sample robot'], {
      en: 'Sample placeholder image for a robot',
      es: 'Imagen de relleno de prueba para un robot',
    })
    const imgActividad: (number | string)[] = []
    for (let i = 1; i <= 4; i += 1) {
      imgActividad.push(
        await crearMedia(
          `ejemplo-actividad-${i}.png`,
          i % 2 ? 'circulos' : 'cuadros',
          [`Actividad ${i} de prueba`, `Sample activity ${i}`],
          {
            en: `Sample placeholder image for activity ${i}`,
            es: `Imagen de relleno de prueba para la actividad ${i}`,
          },
        ),
      )
    }
    const logos: (number | string)[] = []
    for (let i = 1; i <= 5; i += 1) {
      logos.push(
        await crearMedia(
          `ejemplo-logo-${i}.png`,
          i % 2 ? 'triangulos' : 'circulos',
          [`Logo ficticio ${i}`, 'Sample logo'],
          {
            en: `Sample fictional logo ${i}`,
            es: `Logotipo ficticio de prueba ${i}`,
          },
        ),
      )
    }

    // ---- Divisiones y áreas ---------------------------------------------------------------
    const crearDivision = async (es: { descripcion: string; nombre: string; orden: number }, en: { descripcion: string; nombre: string }) => {
      const doc = await payload.create({ ...base, collection: 'divisiones', data: es, locale: 'es' })
      await payload.update({ ...base, collection: 'divisiones', data: en, id: doc.id, locale: 'en' })
      return doc.id
    }
    const divAdministracion = await crearDivision(
      { descripcion: 'Texto de ejemplo: gestiona los recursos, la formación y la comunicación del equipo.', nombre: 'Administración', orden: 1 },
      { descripcion: 'Sample text: manages the team’s resources, education and communication.', nombre: 'Administration' },
    )
    const divIngenieria = await crearDivision(
      { descripcion: 'Texto de ejemplo: diseña, programa y construye el robot.', nombre: 'Ingeniería', orden: 2 },
      { descripcion: 'Sample text: designs, programs and builds the robot.', nombre: 'Engineering' },
    )

    const crearArea = async (opciones: {
      actividades: [string, string][]
      division: number | string
      en: { nombre: string; resumen: string }
      es: { nombre: string; resumen: string }
      orden: number
    }) => {
      const doc = await payload.create({
        ...base,
        collection: 'areas',
        data: {
          ...opciones.es,
          _status: 'published',
          actividadesQueRealiza: opciones.actividades.map(([es]) => ({ texto: es })),
          descripcion: textoEnriquecido({
            parrafos: [`Texto de ejemplo para el área ${opciones.es.nombre}. Reemplázalo con la descripción real.`],
            subtitulo: 'Descripción de prueba',
          }),
          division: opciones.division,
          orden: opciones.orden,
          portada: imgArea,
        },
        locale: 'es',
      } as never)
      const filas = (doc as unknown as { actividadesQueRealiza: { id: string }[] }).actividadesQueRealiza
      await payload.update({
        ...base,
        collection: 'areas',
        data: {
          ...opciones.en,
          _status: 'published',
          actividadesQueRealiza: opciones.actividades.map(([, en], i) => ({ id: filas[i]?.id, texto: en })),
          descripcion: textoEnriquecido({
            parrafos: [`Sample text for the ${opciones.en.nombre} area. Replace it with the real description.`],
            subtitulo: 'Sample description',
          }),
        },
        id: doc.id,
        locale: 'en',
      } as never)
    }

    const areas: Array<[number | string, string, string, string, string]> = [
      [divAdministracion, 'Finanzas', 'Finance', 'administra el presupuesto', 'manages the budget'],
      [divAdministracion, 'Educación STEAM', 'STEAM Education', 'enseña ciencia y tecnología', 'teaches science and technology'],
      [divAdministracion, 'Comunicación', 'Communication', 'cuenta lo que hace el equipo', 'tells what the team does'],
      [divIngenieria, 'Diseño', 'Design', 'diseña las piezas del robot', 'designs the robot parts'],
      [divIngenieria, 'Programación', 'Programming', 'programa el robot', 'programs the robot'],
      [divIngenieria, 'Electrónica', 'Electronics', 'conecta y revisa los circuitos', 'wires and checks the circuits'],
    ]
    let orden = 1
    for (const [division, nombreEs, nombreEn, resumenEs, resumenEn] of areas) {
      await crearArea({
        actividades: [
          ['Actividad de ejemplo 1', 'Sample activity 1'],
          ['Actividad de ejemplo 2', 'Sample activity 2'],
        ],
        division,
        en: { nombre: nombreEn, resumen: `Sample text: this area ${resumenEn}.` },
        es: { nombre: nombreEs, resumen: `Texto de ejemplo: esta área ${resumenEs}.` },
        orden,
      })
      orden += 1
    }

    // ---- Actividades (2 pasadas y 2 próximas respecto al día de la ejecución) ----------------
    const ahora = Date.now()
    const actividades: Array<{ dias: number; duracionDias: number; en: string; es: string }> = [
      { dias: -60, duracionDias: 1, en: 'Sample workshop (past)', es: 'Taller de prueba (pasada)' },
      { dias: -20, duracionDias: 2, en: 'Sample tournament (past)', es: 'Torneo de prueba (pasada)' },
      { dias: 15, duracionDias: 1, en: 'Sample open house (upcoming)', es: 'Jornada de puertas abiertas de prueba (próxima)' },
      { dias: 45, duracionDias: 3, en: 'Sample competition (upcoming)', es: 'Competencia de prueba (próxima)' },
    ]
    for (const [i, act] of actividades.entries()) {
      // 10:00 hora de Torreón (America/Monterrey), no la hora del servidor.
      const inicio = new Date(inicioDelDia(new Date(ahora + act.dias * DIA)).getTime() + 10 * 60 * 60 * 1000)
      const fin = new Date(inicio.getTime() + act.duracionDias * DIA)
      const doc = await payload.create({
        ...base,
        collection: 'actividades',
        data: {
          _status: 'published',
          costo: 'Gratis (dato de ejemplo)',
          descripcion: textoEnriquecido({
            parrafos: ['Texto de ejemplo. Esta actividad no es real; reemplázala con la información verdadera.'],
          }),
          destacada: i % 2 === 1,
          fechaFin: fin.toISOString(),
          fechaInicio: inicio.toISOString(),
          galeria: [imgActividad[i]!],
          lugar: 'Lugar de ejemplo',
          portada: imgActividad[i],
          resumen: 'Texto de ejemplo: actividad de relleno para probar el panel.',
          titulo: act.es,
        },
        locale: 'es',
      } as never)
      await payload.update({
        ...base,
        collection: 'actividades',
        data: {
          _status: 'published',
          costo: 'Free (sample data)',
          descripcion: textoEnriquecido({
            parrafos: ['Sample text. This activity is not real; replace it with the true information.'],
          }),
          lugar: 'Sample place',
          resumen: 'Sample text: placeholder activity to try out the panel.',
          titulo: act.en,
        },
        id: doc.id,
        locale: 'en',
      } as never)
    }

    // ---- Niveles y patrocinadores ---------------------------------------------------------
    const niveles: Array<{ color: string; en: string; es: string; orden: number }> = [
      { color: '#D4AF37', en: 'Gold', es: 'Oro', orden: 1 },
      { color: '#A8A9AD', en: 'Silver', es: 'Plata', orden: 2 },
      { color: '#CD7F32', en: 'Bronze', es: 'Bronce', orden: 3 },
    ]
    const idNivel: (number | string)[] = []
    for (const nivel of niveles) {
      const doc = await payload.create({
        ...base,
        collection: 'niveles-patrocinio',
        data: {
          beneficios: [{ texto: 'Beneficio de ejemplo 1' }, { texto: 'Beneficio de ejemplo 2' }],
          color: nivel.color,
          nombre: nivel.es,
          orden: nivel.orden,
        },
        locale: 'es',
      })
      const filas = (doc as unknown as { beneficios: { id: string }[] }).beneficios
      await payload.update({
        ...base,
        collection: 'niveles-patrocinio',
        data: {
          beneficios: [
            { id: filas[0]?.id, texto: 'Sample benefit 1' },
            { id: filas[1]?.id, texto: 'Sample benefit 2' },
          ],
          nombre: nivel.en,
        },
        id: doc.id,
        locale: 'en',
      } as never)
      idNivel.push(doc.id)
    }

    const patrocinadores: Array<[string, number, boolean]> = [
      ['Empresa Ficticia Uno (de prueba)', 0, true],
      ['Industrias Imaginarias Dos (de prueba)', 1, true],
      ['Comercial de Ejemplo Tres (de prueba)', 1, false],
      ['Taller Inventado Cuatro (de prueba)', 2, false],
      ['Servicios Falsos Cinco (de prueba)', 2, false],
    ]
    for (const [i, [nombre, nivel, destacado]] of patrocinadores.entries()) {
      const doc = await payload.create({
        ...base,
        collection: 'patrocinadores',
        data: {
          _status: 'published',
          descripcion: 'Texto de ejemplo: patrocinador ficticio para probar el panel.',
          destacado,
          facebook: 'https://www.example.com/facebook-de-prueba',
          instagram: 'https://www.example.com/instagram-de-prueba',
          logo: logos[i],
          nivel: idNivel[nivel],
          nombre,
          orden: i + 1,
          sitioWeb: 'https://www.example.com',
        },
        locale: 'es',
      } as never)
      await payload.update({
        ...base,
        collection: 'patrocinadores',
        data: { _status: 'published', descripcion: 'Sample text: fictional sponsor to try out the panel.' },
        id: doc.id,
        locale: 'en',
      } as never)
    }

    // ---- Temporada y robot ----------------------------------------------------------------
    const anio = new Date().getFullYear()
    const temporada = await payload.create({
      ...base,
      collection: 'temporadas',
      data: {
        _status: 'published',
        anio,
        nombreJuego: 'Juego de ejemplo',
        premios: [{ evento: 'Evento de ejemplo', nombre: 'Premio de ejemplo (no es un dato real)' }],
        resultados: [{ evento: 'Evento de ejemplo', resultado: 'Resultado de ejemplo (no es un dato real)' }],
        resumen: 'Texto de ejemplo: esta temporada es de relleno y no contiene resultados reales.',
      },
      locale: 'es',
    } as never)
    const t = temporada as unknown as { premios: { id: string }[]; resultados: { id: string }[] }
    await payload.update({
      ...base,
      collection: 'temporadas',
      data: {
        _status: 'published',
        premios: [{ id: t.premios[0]?.id, nombre: 'Sample award (not real data)' }],
        resultados: [{ id: t.resultados[0]?.id, resultado: 'Sample result (not real data)' }],
        resumen: 'Sample text: this season is a placeholder and contains no real results.',
      },
      id: temporada.id,
      locale: 'en',
    } as never)

    const robot = await payload.create({
      ...base,
      collection: 'robots',
      data: {
        _status: 'published',
        descripcion: textoEnriquecido({
          parrafos: ['Texto de ejemplo. Este robot no existe; reemplázalo con el robot real del equipo.'],
        }),
        especificaciones: [{ etiqueta: 'Peso', valor: 'Valor de ejemplo' }],
        galeria: [imgRobot],
        nombre: 'Robot de ejemplo',
        portada: imgRobot,
        temporada: temporada.id,
      },
      locale: 'es',
    } as never)
    const filasRobot = (robot as unknown as { especificaciones: { id: string }[] }).especificaciones
    await payload.update({
      ...base,
      collection: 'robots',
      data: {
        _status: 'published',
        descripcion: textoEnriquecido({
          parrafos: ['Sample text. This robot does not exist; replace it with the team’s real robot.'],
        }),
        especificaciones: [{ etiqueta: 'Weight', id: filasRobot[0]?.id, valor: 'Sample value' }],
      },
      id: robot.id,
      locale: 'en',
    } as never)

    // ---- Herramientas (la sección queda apagada en Configuración) -------------------------------
    const herramientas: Array<{ en: string; es: string; estado: 'disponible' | 'en-desarrollo'; orden: number }> = [
      { en: 'Sample tool A', es: 'Herramienta de ejemplo A', estado: 'disponible', orden: 1 },
      { en: 'Sample tool B', es: 'Herramienta de ejemplo B', estado: 'en-desarrollo', orden: 2 },
    ]
    for (const h of herramientas) {
      const doc = await payload.create({
        ...base,
        collection: 'herramientas',
        data: {
          _status: 'published',
          descripcion: 'Texto de ejemplo: herramienta de relleno.',
          estado: h.estado,
          nombre: h.es,
          orden: h.orden,
          url: 'https://www.example.com/herramienta-de-prueba',
        },
        locale: 'es',
      } as never)
      await payload.update({
        ...base,
        collection: 'herramientas',
        data: { _status: 'published', descripcion: 'Sample text: placeholder tool.', nombre: h.en },
        id: doc.id,
        locale: 'en',
      } as never)
    }

    // ---- Globales --------------------------------------------------------------------------
    await payload.updateGlobal({
      ...base,
      data: {
        _status: 'published',
        cifras: [{ etiqueta: 'Número del equipo', valor: '8291' }],
        heroBotonTexto: 'Conoce al equipo (de prueba)',
        heroBotonURL: '/areas',
        heroImagen: imgHero,
        heroTexto: 'Texto de ejemplo para la portada del sitio.',
        heroTitulo: 'Golden Yellow Experience 8291 (de prueba)',
        mostrarActividadesProximas: true,
        mostrarPatrocinadoresDestacados: true,
        quienesSomos: 'Texto de ejemplo: aquí va la presentación del equipo. Reemplázalo con el texto real.',
      },
      locale: 'es',
      slug: 'inicio',
    } as never)
    const inicio = await payload.findGlobal({ ...base, depth: 0, locale: 'es', slug: 'inicio' })
    const filaCifra = (inicio as unknown as { cifras: { id: string }[] }).cifras[0]
    await payload.updateGlobal({
      ...base,
      data: {
        _status: 'published',
        cifras: [{ etiqueta: 'Team number', id: filaCifra?.id, valor: '8291' }],
        heroBotonTexto: 'Meet the team (sample)',
        heroTexto: 'Sample text for the site hero.',
        heroTitulo: 'Golden Yellow Experience 8291 (sample)',
        quienesSomos: 'Sample text: the team introduction goes here. Replace it with the real text.',
      },
      locale: 'en',
      slug: 'inicio',
    } as never)

    await payload.updateGlobal({
      ...base,
      data: {
        direccion: 'Calz. Cuauhtémoc 1480 Sur, Eduardo Guerra, 27280 Torreón, Coah.',
        email: 'first@bateil.edu.mx',
        ...textosLegales.es,
        avisoPrivacidad: avisoPrivacidadActualEs,
        mostrarHerramientas: false,
        nombreEquipo: 'Golden Yellow Experience',
        numeroEquipo: 8291,
        redes: {
          facebook: 'https://www.facebook.com/p/Yellow-Experience-8291-100087047145897/',
          instagram: 'https://www.instagram.com/yellowexperience8291/',
          tiktok: 'https://www.tiktok.com/@yellow.experience.8291',
        },
      },
      locale: 'es',
      slug: 'configuracion',
    } as never)
    await payload.updateGlobal({
      ...base,
      data: { ...textosLegales.en, avisoPrivacidad: avisoPrivacidadActualEn },
      locale: 'en',
      slug: 'configuracion',
    } as never)

    await commitTransaction(req)
    console.log(
      '\nContenido de ejemplo cargado: imágenes, 2 divisiones, 6 áreas, 4 actividades, 3 niveles, 5 patrocinadores, 1 temporada, 1 robot, 2 herramientas y los datos de Inicio y Configuración.\n' +
        'Sample content loaded.\n',
    )
    return 0
  } catch (error) {
    await killTransaction(req)
    // La transacción deshace la base de datos, pero los archivos ya escritos hay que borrarlos.
    const carpeta = (payload.collections.media.config.upload as { staticDir?: string }).staticDir
    if (carpeta) {
      await Promise.all(archivosCreados.map((n) => fs.rm(path.join(carpeta, n), { force: true })))
    }
    console.error('\nNo se pudo cargar el contenido de ejemplo; no se guardó nada.\n', error)
    return 1
  }
}

const codigo = await sembrar()
process.exit(codigo)
