FROM node:22-bookworm-slim AS build
WORKDIR /app
COPY admin/package*.json admin/
RUN npm --prefix admin ci --no-audit --no-fund
COPY package.json ./
RUN npm run setup:pdf
COPY . .
ARG VITE_SUPABASE_URL
ARG VITE_SUPABASE_ANON_KEY
RUN npm run build:all

FROM nginx:alpine
COPY docker/site.conf /etc/nginx/conf.d/default.conf
COPY --from=build /app/dist/ /usr/share/nginx/html/
COPY --from=build /app/admin/dist/ /usr/share/nginx/html/admin/
RUN chmod -R a+rX /usr/share/nginx/html
