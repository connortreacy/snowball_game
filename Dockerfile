FROM node:22-slim AS build
WORKDIR /game
COPY src ./src
COPY assets ./assets
COPY manifest.json build.mjs ./
RUN node build.mjs
FROM caddy:2
COPY Caddyfile /etc/caddy/Caddyfile
COPY --from=build /game/dist/index.html /srv/index.html
