#!/usr/bin/env bash
# Carga en la pila Docker los datos de otra instalación (o de un respaldo). REEMPLAZA los actuales.
# Uso: scripts/importar.sh <respaldo.dump> <carpeta-o-tar-de-media>
#   respaldo.dump: formato custom de pg_dump (-Fc).
#   media: carpeta con las imágenes, o un .tar / .tar.gz de ella.
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

[[ $# -eq 2 ]] || error "Uso: scripts/importar.sh <respaldo.dump> <carpeta-o-tar-de-media>"
dump="$1"
media="$2"
[[ -f "$dump" && -r "$dump" ]] || error "No se puede leer el respaldo: $dump"
[[ -d "$media" || -f "$media" ]] || error "No existe la carpeta o el archivo de imágenes: $media"
comprobar_entorno

temporal="$(mktemp -d)"
trap 'rm -rf "$temporal"' EXIT

# Las imágenes se preparan primero: si el archivo está dañado, no se toca nada.
if [[ -d "$media" ]]; then
  origen="$(cd "$media" && pwd)"
else
  tar -xf "$media" -C "$temporal" || error "No se pudo extraer $media"
  origen="$temporal"
  # Si el tar trae una sola carpeta "media", se usa su contenido.
  if [[ -d "$temporal/media" && "$(ls -A "$temporal")" == "media" ]]; then origen="$temporal/media"; fi
fi
archivos="$(find "$origen" -type f | wc -l)"

levantar_base
en_base 'pg_restore --list' <"$dump" >/dev/null || error "$dump no es un respaldo válido en formato custom."

# La imagen web hace falta para copiar las imágenes y migrar.
aviso "Construyendo la imagen web (si ya está construida, tarda poco)..."
dc build web </dev/null

cat <<AVISO

ATENCIÓN: se van a REEMPLAZAR la base de datos y las imágenes de esta instalación.
  Respaldo:  $dump
  Imágenes:  $media ($archivos archivos)
Si hay datos que quieras conservar, cancela y ejecuta antes scripts/respaldar.sh.

AVISO
read -r -p "Escribe REEMPLAZAR para continuar: " respuesta || respuesta=""
[[ "$respuesta" == "REEMPLAZAR" ]] || error "Cancelado. No se cambió nada."

aviso "Deteniendo el sitio..."
dc stop web </dev/null

# Se restaura en una base aparte: si falla, los datos actuales quedan intactos.
aviso "Restaurando la base de datos..."
en_base 'dropdb --if-exists --force -U "$POSTGRES_USER" importando && createdb -U "$POSTGRES_USER" importando' </dev/null
if ! en_base 'pg_restore --no-owner --no-privileges --exit-on-error -U "$POSTGRES_USER" -d importando' <"$dump"; then
  en_base 'dropdb --if-exists --force -U "$POSTGRES_USER" importando' </dev/null
  dc up -d </dev/null
  error "La restauración falló. Los datos anteriores no se modificaron."
fi
en_base 'dropdb --force -U "$POSTGRES_USER" "$POSTGRES_DB" &&
  psql -v ON_ERROR_STOP=1 -q -U "$POSTGRES_USER" -d postgres -c "ALTER DATABASE importando RENAME TO \"$POSTGRES_DB\""' </dev/null

aviso "Copiando las imágenes..."
tar -C "$origen" -cf - . | en_media 'find /app/media -mindepth 1 -delete && tar -C /app/media --no-same-owner --no-same-permissions --no-overwrite-dir -xf -'

aviso "Aplicando migraciones..."
dc run --rm --no-deps -T web migrar </dev/null ||
  error "Falló una migración sobre los datos importados. El sitio queda detenido; revisa los mensajes anteriores."

aviso "Iniciando el sitio..."
dc up -d --wait </dev/null || error "Los datos se importaron, pero el sitio no quedó sano. Revisa: docker compose logs web"
aviso "Importación terminada. Comprueba el sitio y el inicio de sesión en /admin."
