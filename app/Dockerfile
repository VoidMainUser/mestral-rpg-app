# BFly — imagem do projeto novo (Fase B), deployada no mesmo app Fly "mestral-rpg".
# Contexto de build = pasta app/ (onde vive este Dockerfile).
# Multi-stage: build do web (Vite + PWA) -> runtime Node 22 enxuto servindo
# estáticos pelo Fastify + better-sqlite3 nativo.
FROM node:22-bookworm-slim AS build
WORKDIR /app
# npm workspaces: os três manifests entram antes do `npm ci`.
COPY package.json package-lock.json ./
COPY server/package.json server/package.json
COPY web/package.json web/package.json
# `--ignore-scripts` usa o prebuilt N-API do better-sqlite3 (prebuilds/,
# linux-x64 incluso) e dispensa node-gyp/python/make na imagem slim.
RUN npm ci --no-audit --no-fund --ignore-scripts
COPY scripts/ scripts/
COPY server/ server/
COPY web/ web/
# scripts/build.mjs -> `npm run build -w web` (make-icons + vite build + pwa-build).
RUN npm run build

FROM debian:bookworm-slim AS litestream
ARG LITESTREAM_VERSION=0.5.21
ARG LITESTREAM_SHA256=c6bf22d41d4d33a1b7bdcab72babba74f412d20b3404ac4079dd32902c914cb6
RUN apt-get update \
 && apt-get install -y --no-install-recommends ca-certificates curl \
 && rm -rf /var/lib/apt/lists/*
RUN curl -fsSL -o /tmp/litestream.tar.gz "https://github.com/benbjohnson/litestream/releases/download/v${LITESTREAM_VERSION}/litestream-${LITESTREAM_VERSION}-linux-x86_64.tar.gz" \
 && echo "${LITESTREAM_SHA256}  /tmp/litestream.tar.gz" | sha256sum -c - \
 && tar -xzf /tmp/litestream.tar.gz -C /usr/local/bin litestream \
 && chmod 0755 /usr/local/bin/litestream \
 && rm /tmp/litestream.tar.gz

FROM node:22-bookworm-slim AS runtime
ENV NODE_ENV=production \
    PORT=3000 \
    DATA_DIR=/data \
    COOKIE_SECURE=true
WORKDIR /app
COPY package.json package-lock.json ./
COPY server/package.json server/package.json
COPY web/package.json web/package.json
# Só dependências de produção; `--ignore-scripts` pelo mesmo motivo do build.
RUN npm ci --omit=dev --no-audit --no-fund --ignore-scripts
# gosu: o entrypoint ajusta o dono do volume (/data chega root:root no Fly)
# e desce para o usuário `node` (uid 1000).
RUN apt-get update \
 && apt-get install -y --no-install-recommends gosu \
 && rm -rf /var/lib/apt/lists/*
# Cópia seletiva: testes e docs ficam fora da imagem.
COPY server/src server/src
COPY server/catalog server/catalog
COPY server/migrations server/migrations
COPY scripts/ scripts/
COPY litestream.yml ./litestream.yml
COPY --from=litestream /usr/local/bin/litestream /usr/local/bin/litestream
COPY --from=build /app/web/dist web/dist
# /data/fase-b: banco/uploads/backups do projeto novo, isolados do DB antigo.
RUN mkdir -p /data/fase-b && chown -R node:node /app /data
EXPOSE 3000
HEALTHCHECK --interval=30s --timeout=5s --start-period=15s --retries=3 \
  CMD node -e "fetch('http://127.0.0.1:'+(process.env.PORT||3000)+'/api/health').then(r=>r.json().then(b=>process.exit(r.ok&&b.status==='ok'?0:1))).catch(()=>process.exit(1))"
ENTRYPOINT ["sh", "-c", "if [ \"$(id -u)\" = \"0\" ]; then chown -R node:node /data 2>/dev/null || true; exec gosu node \"$@\"; fi; exec \"$@\"", "--"]
CMD ["node", "scripts/start-runtime.mjs"]
