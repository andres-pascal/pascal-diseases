#!/bin/sh
# Idempotent helper to wire clinico.drugsconcomitant.com into ../pascal/Caddyfile
# and reload pascal-caddy-1 without interrupting drugsconcomitant.com.

set -eu

CADDYFILE="../pascal/Caddyfile"

if [ ! -f "$CADDYFILE" ]; then
  echo "ERROR: No se encontro $CADDYFILE (ejecuta este script desde ~/pascal-diseases)." >&2
  exit 1
fi

if grep -q "pascal-clinico:80" "$CADDYFILE"; then
  echo "El bloque de clinico.drugsconcomitant.com ya existe en $CADDYFILE."
else
  cp "$CADDYFILE" "${CADDYFILE}.bak"
  cat >> "$CADDYFILE" <<'EOF'

clinico.{$PASCAL_PILOT_DOMAIN:drugsconcomitant.com} {
	encode zstd gzip

	header {
		Strict-Transport-Security "max-age=31536000; includeSubDomains"
		X-Content-Type-Options "nosniff"
		X-Frame-Options "DENY"
		Referrer-Policy "no-referrer"
		Permissions-Policy "camera=(), microphone=(), geolocation=()"
		-Server
	}

	# Zero-PHI access posture: static offline-first clinical cube
	reverse_proxy pascal-clinico:80
}
EOF
  echo "Bloque clinico agregado a $CADDYFILE (respaldo en ${CADDYFILE}.bak)."
fi

echo "Recargando pascal-caddy-1..."
if docker exec pascal-caddy-1 caddy reload --config /etc/caddy/Caddyfile --adapter caddyfile; then
  echo "OK: pascal-caddy-1 recargado sin cortes."
else
  echo "Reiniciando pascal-caddy-1 para aplicar el nuevo Caddyfile..."
  docker restart pascal-caddy-1
fi

echo "Verificando conectividad interna Caddy -> pascal-clinico:80..."
docker exec pascal-caddy-1 wget -qO- http://pascal-clinico:80/healthz
echo "LISTO: clinico.drugsconcomitant.com enrutado a pascal-clinico:80."
