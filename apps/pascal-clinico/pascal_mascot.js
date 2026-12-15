/**
 * Inline SVG Mascot Renderer for Clinical Pascal (Black Labrador + 4 Deterministic Bandanas)
 * Visually aligned with Concomitant Pascal (drugsconcomitant.com) — 100% crisp vector, zero external assets.
 */

const BANDANA_PALETTE = {
  mint_green: { fill: "#0F766E", fold: "#14B8A6", ring: "#CCFBF1", bg: "#F0FDFA" },
  amber: { fill: "#D97706", fold: "#F59E0B", ring: "#FDE68A", bg: "#FFFBEB" },
  clinical_blue: { fill: "#1D4ED8", fold: "#3B82F6", ring: "#BFDBFE", bg: "#EFF6FF" },
  crimson_red: { fill: "#DC2626", fold: "#EF4444", ring: "#FECACA", bg: "#FEF2F2" },
};

export function renderPascalMascotSvg(bandanaColor = "amber", size = 56, urgent = false) {
  const pal = BANDANA_PALETTE[bandanaColor] ?? BANDANA_PALETTE.amber;
  const earTilt =
    bandanaColor === "crimson_red"
      ? "transform='rotate(-6 26 24)'"
      : bandanaColor === "amber"
        ? "transform='rotate(-3 26 24)'"
        : "";
  const urgentDot = urgent
    ? `<circle cx="54" cy="10" r="6" fill="#DC2626" stroke="#FFFFFF" stroke-width="2"/><text x="54" y="13" text-anchor="middle" font-size="8" font-weight="800" fill="#FFFFFF">!</text>`
    : "";

  return `
    <svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <circle cx="32" cy="32" r="30" fill="${pal.bg}" stroke="${pal.ring}" stroke-width="2.5"/>
      <!-- Body & shoulders -->
      <path d="M16 58C17.5 46.5 23.5 42 32 42C40.5 42 46.5 46.5 48 58" fill="#1E242B"/>
      <!-- Ears -->
      <path ${earTilt} d="M21 21C16.5 22 14 27.5 15.2 33.2C16.1 37.2 19.5 37.5 21.6 34.4L23.5 25.5Z" fill="#14181D"/>
      <path d="M43 21C47.5 22 50 27.5 48.8 33.2C47.9 37.2 44.5 37.5 42.4 34.4L40.5 25.5Z" fill="#14181D"/>
      <!-- Head -->
      <ellipse cx="32" cy="27.5" rx="12.2" ry="11.5" fill="#1E242B"/>
      <!-- Subtle sheen -->
      <ellipse cx="28.5" cy="21" rx="4.5" ry="2.2" fill="#323C47" opacity="0.55"/>
      <!-- Muzzle -->
      <ellipse cx="32" cy="32.2" rx="6.6" ry="5" fill="#2A323C"/>
      <!-- Eyes -->
      <circle cx="27.4" cy="26.2" r="1.8" fill="#FFFFFF"/>
      <circle cx="27.6" cy="26.2" r="1.05" fill="#0B0E11"/>
      <circle cx="36.6" cy="26.2" r="1.8" fill="#FFFFFF"/>
      <circle cx="36.4" cy="26.2" r="1.05" fill="#0B0E11"/>
      <!-- Nose -->
      <ellipse cx="32" cy="30.8" rx="3.1" ry="2.2" fill="#0B0E11"/>
      <ellipse cx="31.3" cy="30.2" rx="1" ry="0.5" fill="#64748B" opacity="0.7"/>
      <!-- Gentle mouth -->
      <path d="M29.4 34.3C30.4 35.4 31.3 35.2 32 34.5C32.7 35.2 33.6 35.4 34.6 34.3" stroke="#0B0E11" stroke-width="1.3" stroke-linecap="round"/>
      <!-- Signature Clinical Pascal Bandana -->
      <path d="M21.2 40.5C25 43.2 39 43.2 42.8 40.5L32 54.5L21.2 40.5Z" fill="${pal.fill}"/>
      <path d="M23.2 41.2C26.4 43.1 37.6 43.1 40.8 41.2L32 48.2L23.2 41.2Z" fill="${pal.fold}" opacity="0.55"/>
      <!-- Medical cross emblem on bandana -->
      <rect x="30.8" y="43.8" width="2.4" height="6.2" rx="0.7" fill="#FFFFFF" opacity="0.95"/>
      <rect x="28.9" y="45.7" width="6.2" height="2.4" rx="0.7" fill="#FFFFFF" opacity="0.95"/>
      ${urgentDot}
    </svg>
  `;
}
