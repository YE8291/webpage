# Funciones compartidas por los scripts. No se ejecuta solo.

RAIZ="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"

aviso() { printf '==> %s\n' "$*"; }
error() { printf 'ERROR: %s\n' "$*" >&2; exit 1; }

dc() { docker compose --project-directory "$RAIZ" -f "$RAIZ/docker-compose.yml" "$@"; }

comprobar_entorno() {
  command -v docker >/dev/null || error "Docker no está instalado."
  docker info >/dev/null 2>&1 || error "No se puede usar Docker. ¿Está encendido y tu usuario está en el grupo docker?"
  [[ -f "$RAIZ/.env" ]] || error "Falta $RAIZ/.env (copia .env.example y complétalo)."
}

# Inicia la base de datos y espera a que esté sana.
levantar_base() {
  aviso "Comprobando la base de datos..."
  dc up -d --wait db </dev/null || error "La base de datos no arrancó. Revisa: docker compose logs db"
}

# Ejecuta una orden de shell dentro del contenedor de la base (con sus variables POSTGRES_*).
# La entrada estándar se pasa tal cual.
en_base() { dc exec -T db sh -c "$1"; }

# Ejecuta una orden en un contenedor web temporal, sin pasar por el arranque normal.
en_media() { dc run --rm --no-deps -T --entrypoint sh web -c "$1"; }
