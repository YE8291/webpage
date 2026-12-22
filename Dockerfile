# Imagen de producción del sitio. Base Debian (glibc) porque sharp la necesita.
# No usa funciones exclusivas de BuildKit.

FROM node:24-bookworm-slim AS base
WORKDIR /app
ENV NEXT_TELEMETRY_DISABLED=1

FROM base AS herramientas
RUN npm install --global pnpm@12.30.1
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml ./

# Todas las dependencias, para compilar.
FROM herramientas AS dependencias
RUN pnpm install --frozen-lockfile

# Solo las de producción, para la imagen final.
FROM herramientas AS dependencias-produccion
RUN pnpm install --prod --frozen-lockfile

FROM dependencias AS compilacion
COPY . .
# Estos dos valores quedan compilados dentro del sitio.
ARG NEXT_PUBLIC_SERVER_URL
ARG ALLOWED_ORIGINS=""
# PAYLOAD_SECRET y DATABASE_URL son de relleno: la compilación no se conecta a ninguna base y
# no quedan guardados en la imagen. El límite de memoria es para servidores modestos.
RUN PAYLOAD_SECRET=solo-para-compilar \
    DATABASE_URL=postgresql://nadie:nada@127.0.0.1:1/ninguna \
    NODE_OPTIONS="--no-deprecation --max-old-space-size=3072" \
    node_modules/.bin/next build \
  && rm -rf .next/cache

FROM base AS final
ENV NODE_ENV=production \
    MEDIA_DIR=/app/media
COPY --from=dependencias-produccion /app/node_modules ./node_modules
COPY package.json next.config.ts tsconfig.json ./
# El código fuente hace falta para que "payload migrate" lea la configuración y las migraciones.
COPY src ./src
COPY docker ./docker
COPY --from=compilacion /app/.next ./.next
# El volumen de imágenes hereda este dueño la primera vez que se crea.
RUN mkdir -p media .next/cache && chown node:node media .next/cache
USER node
EXPOSE 3000
ENTRYPOINT ["bash", "/app/docker/entrada.sh"]
CMD ["servir"]
