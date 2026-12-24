// Next ejecuta register() una vez al arrancar el servidor (no al compilar).

export async function register(): Promise<void> {
  if (process.env.NEXT_RUNTIME !== 'nodejs') return
  try {
    // Valida el entorno: una configuración peligrosa (ver src/lib/googleConfig.ts) no debe arrancar.
    await import('./env')
  } catch (error) {
    console.error(`El sitio no puede arrancar: ${(error as Error).message}`)
    process.exit(1)
  }
  const { iniciarTareas } = await import('./lib/tareas')
  iniciarTareas()
}
