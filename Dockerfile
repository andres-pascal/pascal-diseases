# Pascal Clínico v2.0.0 — Lightweight Offline-First Static Container (Hetzner / Docker)
# Serves apps/pascal-clinico/ (zero runtime backend, ~8 MB RAM, gzip + privacy headers).
FROM nginx:1.27-alpine

RUN rm -f /etc/nginx/conf.d/default.conf
COPY deploy/nginx.conf /etc/nginx/conf.d/default.conf
COPY apps/pascal-clinico/ /usr/share/nginx/html/

# Remove Cloudflare-only _headers file from static webroot
RUN rm -f /usr/share/nginx/html/_headers

EXPOSE 80

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
  CMD wget -qO- http://127.0.0.1/healthz || exit 1

CMD ["nginx", "-g", "daemon off;"]
