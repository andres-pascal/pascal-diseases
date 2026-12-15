# Guía de Despliegue — Opción A (`clinico.drugsconcomitant.com`)

Arquitectura federada y *offline-first* sin servidor backend: **repositorio GitHub independiente (`pascal-diseases`)**, CI automático de **35 axiomas + paridad SHA-256**, despliegue estático en Edge CDN bajo el subdominio **`clinico.drugsconcomitant.com`** y puente *client-side* seguro hacia **`https://drugsconcomitant.com/`**.

---

## Paso 1 — Subir el repositorio a GitHub

1. Creá un repositorio vacío en GitHub (ej. `pascal-diseases`, **sin** inicializar README ni `.gitignore` porque ya existen localmente).
2. Desde `d:\Pascal_Diseases` ejecutá:

```powershell
git remote add origin https://github.com/<TU_USUARIO>/pascal-diseases.git
git push -u origin main
```

3. En la pestaña **Actions** de GitHub verás ejecutarse automáticamente [ci.yml](file:///d:/Pascal_Diseases/.github/workflows/ci.yml), verificando:
   - `npm run verify:py` (35 axiomas en Python)
   - `npm run build:core` (compilación ESM *offline*)
   - `npm run test:core` (47 tests TS + paridad `< 1e-9` y SHA-256 en `gv1`–`gv8`)
   - Chequeo sintáctico de `app.js`, `pascal_mascot.js` y `sw.js`.

---

## Paso 2 — Montar online como subdominio `clinico.drugsconcomitant.com`

Elegí el proveedor donde ya alojás `drugsconcomitant.com` (todos funcionan gratis con SSL automático y cero backend):

| Proveedor | Configuración (ya preconfigurada en el repo) | Registro DNS en `drugsconcomitant.com` |
|---|---|---|
| **Cloudflare Pages *(ideal si DNS ya está en Cloudflare)*** | Conectar repo → Build command: `npm run build:core` (o vacío porque `apps/pascal-clinico/core/` ya va compilado) · Output directory: `apps/pascal-clinico` · Env var: `NODE_VERSION=24`. Usa [\_headers](file:///d:/Pascal_Diseases/apps/pascal-clinico/_headers). | Custom domain `clinico.drugsconcomitant.com` → Cloudflare crea automáticamente el `CNAME` hacia `<proyecto>.pages.dev`. |
| **Vercel** | Importar repo GitHub → detecta automáticamente [vercel.json](file:///d:/Pascal_Diseases/vercel.json) (`outputDirectory: apps/pascal-clinico`). En *Settings → Node.js Version* seleccionar **24.x**. | `CNAME` · Host: `clinico` · Target: `cname.vercel-dns.com`. |
| **Netlify** | Importar repo GitHub → detecta automáticamente [netlify.toml](file:///d:/Pascal_Diseases/netlify.toml) (`publish = apps/pascal-clinico`, `NODE_VERSION = 24`). | `CNAME` · Host: `clinico` · Target: `<tu-sitio>.netlify.app`. |
| **GitHub Pages** | En *Settings → Pages → Source* elegir **GitHub Actions** (usa [deploy-pages.yml](file:///d:/Pascal_Diseases/.github/workflows/deploy-pages.yml)) y colocar Custom domain `clinico.drugsconcomitant.com`. | `CNAME` · Host: `clinico` · Target: `<TU_USUARIO>.github.io`. |

> **Privacidad clínica:** Ningún dato del paciente sale del dispositivo. El motor estadístico completo (`@pascal-dx/core v2.0.0`) corre en el navegador/teléfono en `< 2 ms`, y los headers envían `Referrer-Policy: no-referrer`.

---

## Paso 2B — Alternativa en Hetzner con Docker (`Dockerfile` + `docker-compose.yml`)

Si alojás *Concomitant Pascal* en **Hetzner con Docker** y Cloudflare como DNS/Proxy:

1. En **Cloudflare → `drugsconcomitant.com` → DNS**, creá un registro `A` (o `CNAME` a `drugsconcomitant.com`):
   - **Name:** `clinico` · **Target:** la IP de tu servidor Hetzner · **Proxy status:** Proxied (nube naranja).
2. En tu servidor **Hetzner (SSH)**:
   ```bash
   git clone https://github.com/andres-pascal/pascal-diseases.git /opt/pascal-diseases
   cd /opt/pascal-diseases
   docker compose up -d --build
   curl -fsS http://127.0.0.1:8088/healthz
   ```
3. En tu **reverse proxy de Hetzner** (el mismo que sirve `drugsconcomitant.com`), agregá el enrutamiento para `clinico.drugsconcomitant.com` hacia `http://127.0.0.1:8088`:
   - **Nginx:**
     ```nginx
     server {
         listen 80;
         server_name clinico.drugsconcomitant.com;
         location / {
             proxy_pass http://127.0.0.1:8088;
             proxy_set_header Host $host;
             proxy_set_header X-Real-IP $remote_addr;
             proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
             proxy_set_header X-Forwarded-Proto $scheme;
         }
     }
     ```
   - **Caddy:**
     ```caddy
     clinico.drugsconcomitant.com {
         reverse_proxy 127.0.0.1:8088
     }
     ```
   - **Traefik (labels en `docker-compose.yml`):** conectar el servicio `pascal-clinico` a tu red Docker de Traefik con regla ``Host(`clinico.drugsconcomitant.com`)``.
4. Para futuras actualizaciones (ej. nuevas enfermedades `L4`):
   ```bash
   cd /opt/pascal-diseases && git pull && docker compose up -d --build
   ```

---

## Paso 3 — Recepción del puente en `drugsconcomitant.com` (opcional, 12 líneas)

Cuando el médico pulsa **"Abrir en Concomitant Pascal ↗"** desde una línea terapéutica en *Pascal Clínico*, se abre:

```text
https://drugsconcomitant.com/#pascal_dx_orders=<base64url(JSON)>
```

Porque viaja en el fragmento `#`, **el esquema terapéutico jamás llega a los logs HTTP del servidor**. Para que `drugsconcomitant.com` precargue automáticamente las órdenes `MedicationOrder[]`, basta agregar este pequeño receptor al arranque de Concomitant Pascal:

```javascript
export function readPascalDxHandoffFromHash() {
  const hash = window.location.hash || "";
  const match = hash.match(/pascal_dx_orders=([A-Za-z0-9_-]+)/);
  if (!match) return null;
  const b64 = match[1].replace(/-/g, "+").replace(/_/g, "/");
  const bytes = Uint8Array.from(atob(b64), (c) => c.charCodeAt(0));
  const payload = JSON.parse(new TextDecoder().decode(bytes));
  // Limpiar hash tras consumir para no retener datos en historial
  history.replaceState(null, "", window.location.pathname + window.location.search);
  return payload; // { contract_version: "2.1.0", disease_id, icd11_code, scenario_id, line_id, orders: MedicationOrder[] }
}
```

---

## Paso 4 — Instalación Móvil Offline (Android e iOS)

1. **Inmediato (PWA *offline*):** al abrir `https://clinico.drugsconcomitant.com` en Chrome (Android) o Safari (iOS) → **"Agregar a pantalla de inicio"**. El Service Worker ([sw.js](file:///d:/Pascal_Diseases/apps/pascal-clinico/sw.js)) precachea el cubo CIE-11 y el motor ESM completo para funcionar sin señal.
2. **Tiendas nativas (App Store / Google Play):** envolver directamente `apps/pascal-clinico/` con **Capacitor** (`webDir: "apps/pascal-clinico"`) o importar `@pascal-dx/core` desde **Expo / React Native** sin modificar una sola línea del motor matemático.
