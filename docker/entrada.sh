#!/usr/bin/env bash
# Arranque del contenedor web.
#   servir (por defecto): espera la base, aplica migraciones y sirve el sitio.
#   migrar:               espera la base y aplica migraciones.
# Si una migración falla, el contenedor termina con error y NO sirve el sitio.
set -euo pipefail
cd "$(dirname "${BASH_SOURCE[0]}")/.."

export NODE_OPTIONS="${NODE_OPTIONS:---no-deprecation}"

# Arma DATABASE_URL (codificando usuario y contraseña) si no viene definida.
if [[ -z "${DATABASE_URL:-}" ]]; then
  : "${POSTGRES_USER:?Falta POSTGRES_USER}" "${POSTGRES_PASSWORD:?Falta POSTGRES_PASSWORD}" "${POSTGRES_DB:?Falta POSTGRES_DB}"
  DATABASE_URL="$(node -e '
    const e = process.env, c = encodeURIComponent
    process.stdout.write(`postgresql://${c(e.POSTGRES_USER)}:${c(e.POSTGRES_PASSWORD)}@${e.POSTGRES_HOST || "db"}:${e.POSTGRES_PORT || 5432}/${c(e.POSTGRES_DB)}`)
  ')"
  export DATABASE_URL
fi

migrar() {
  node docker/base.mjs esperar
  echo "[entrada] Aplicando migraciones..."
  if ! node_modules/.bin/payload migrate </dev/null; then
    echo "[entrada] ERROR: falló una migración. El sitio NO se va a servir. Revisa los mensajes anteriores." >&2
    exit 1
  fi
  # Payload puede salir con éxito sin haber migrado (por ejemplo, si pide confirmación).
  node docker/base.mjs verificar
}

case "${1:-servir}" in
  servir)
    migrar
    echo "[entrada] Iniciando el sitio en el puerto 3000."
    exec node node_modules/next/dist/bin/next start -H 0.0.0.0 -p 3000
    ;;
  migrar)
    migrar
    ;;
  *)
    exec "$@"
    ;;
esac
