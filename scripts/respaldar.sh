#!/usr/bin/env bash
# Respaldo MANUAL de la base de datos y de las imágenes subidas.
# Uso: scripts/respaldar.sh <carpeta-destino>
set -euo pipefail
source "$(dirname "${BASH_SOURCE[0]}")/comun.sh"

[[ $# -eq 1 ]] || error "Uso: scripts/respaldar.sh <carpeta-destino>"
comprobar_entorno

umask 077
mkdir -p "$1"
destino="$(cd "$1" && pwd)"
marca="$(date +%Y%m%d-%H%M%S)"
dump="$destino/golden-$marca.dump"
media="$destino/golden-$marca-media.tar"
trap 'rm -f "$dump.parcial" "$media.parcial"' EXIT

levantar_base

aviso "Volcando la base de datos..."
en_base 'pg_dump -Fc -U "$POSTGRES_USER" -d "$POSTGRES_DB"' </dev/null >"$dump.parcial"
en_base 'pg_restore --list' <"$dump.parcial" >/dev/null || error "El volcado quedó dañado."

aviso "Empaquetando las imágenes..."
en_media 'tar -C /app/media -cf - .' </dev/null >"$media.parcial"
tar -tf "$media.parcial" >/dev/null || error "El archivo de imágenes quedó dañado."

mv "$dump.parcial" "$dump"
mv "$media.parcial" "$media"

aviso "Respaldo terminado:"
ls -lh "$dump" "$media"
aviso "Copia estos dos archivos fuera del servidor. El archivo .env se guarda aparte."
