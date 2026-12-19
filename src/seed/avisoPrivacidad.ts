// Texto inicial de PRUEBA del aviso de privacidad. No es un texto legal ni definitivo: solo dice
// qué hace hoy el sitio y deja marcado lo que el equipo debe revisar y completar antes de publicar.
// Lo usan el contenido de ejemplo (seed) y la migración "formularios".

import { textoEnriquecido } from './lexical'

export const avisoPrivacidadEs = textoEnriquecido({
  subtitulo: 'BORRADOR DE PRUEBA, PENDIENTE DE REVISIÓN POR EL EQUIPO',
  parrafos: [
    'Este texto es provisional y no es el aviso de privacidad definitivo. El equipo debe revisarlo, completarlo y reemplazarlo en el panel (Configuración, pestaña Privacidad) antes de publicar el sitio.',
    'Qué hacen hoy los formularios del sitio: los formularios Únete y Patrocínanos piden un nombre, un correo electrónico, un mensaje y, de forma opcional, un área o nivel de interés (y en Patrocínanos, el nombre de la empresa u organización). No piden teléfono, edad, escuela ni domicilio.',
    'Los mensajes se guardan únicamente en el panel de administración del sitio, donde los leen administradores y editores del equipo. El sitio no los envía por correo electrónico.',
    'Pendiente de definir por el equipo: quién es la persona o entidad responsable de los datos, para qué se usarán exactamente, cuánto tiempo se conservarán, cómo se puede solicitar su consulta, corrección o eliminación, con quién se comparten (si es el caso) y qué hacer cuando escribe una persona menor de edad.',
  ],
})

export const avisoPrivacidadEn = textoEnriquecido({
  subtitulo: 'TEST DRAFT, PENDING REVIEW BY THE TEAM',
  parrafos: [
    'This text is provisional and is not the final privacy notice. The team must review it, complete it and replace it in the panel (Settings, Privacy tab) before the site is published.',
    'What the site forms do today: the Join and Sponsor forms ask for a name, an email address, a message and, optionally, an area or level of interest (and, for Sponsor, the company or organisation name). They do not ask for a phone number, age, school or home address.',
    'Messages are stored only in the site administration panel, where team administrators and editors read them. The site does not send them by email.',
    'Pending for the team to define: who is the person or entity responsible for the data, exactly what it will be used for, how long it will be kept, how to ask to see, correct or delete it, who it is shared with (if anyone), and what to do when a minor writes in.',
  ],
})
