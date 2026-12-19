// Cabeceras de las que se puede leer la IP del visitante (ver TRUSTED_PROXY_HEADER en .env.example).
export const cabecerasIPValidas = ['cf-connecting-ip', 'x-forwarded-for'] as const
export type CabeceraIP = (typeof cabecerasIPValidas)[number]
