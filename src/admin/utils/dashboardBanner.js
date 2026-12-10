/**
 * Dashboard welcome banner — a self-contained 16:9 SVG hero for Business Card
 * Block, exported as a data URI so it needs no asset-pipeline wiring.
 *
 * It is drawn at the exact 16:9 ratio of the `.bcbWelcomeBanner` box, so the
 * box's `object-fit: cover` fills the frame with NO cropping. The background
 * resolves to the dashboard primary blue (#146ef5) at the bottom so the box's
 * `::before` blue gradient overlay blends in seamlessly; the wordmark + tagline
 * stay in the clean upper area, clear of that overlay.
 */
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360" font-family="'Segoe UI', system-ui, -apple-system, Roboto, Helvetica, Arial, sans-serif">
  <defs>
    <linearGradient id="bcbBg" x1="0" y1="0" x2="640" y2="360" gradientUnits="userSpaceOnUse">
      <stop offset="0" stop-color="#0A1A3F"/>
      <stop offset=".55" stop-color="#1A45B5"/>
      <stop offset="1" stop-color="#146EF5"/>
    </linearGradient>
    <radialGradient id="bcbGlow" cx="0" cy="0" r="1" gradientUnits="userSpaceOnUse" gradientTransform="translate(548 64) rotate(118) scale(232)">
      <stop stop-color="#5C97FF" stop-opacity=".55"/>
      <stop offset="1" stop-color="#5C97FF" stop-opacity="0"/>
    </radialGradient>
    <linearGradient id="bcbCard" x1="0" y1="0" x2="0" y2="1">
      <stop stop-color="#FFFFFF"/>
      <stop offset="1" stop-color="#EDF3FF"/>
    </linearGradient>
    <pattern id="bcbDots" width="22" height="22" patternUnits="userSpaceOnUse">
      <circle cx="2" cy="2" r="1.6" fill="#FFFFFF" fill-opacity=".07"/>
    </pattern>
    <filter id="bcbShadow" x="-30%" y="-30%" width="160%" height="160%">
      <feDropShadow dx="0" dy="12" stdDeviation="16" flood-color="#05102A" flood-opacity=".38"/>
    </filter>
  </defs>

  <!-- background -->
  <rect width="640" height="360" fill="url(#bcbBg)"/>
  <rect width="640" height="360" fill="url(#bcbDots)"/>
  <rect width="640" height="360" fill="url(#bcbGlow)"/>
  <circle cx="64" cy="332" r="130" fill="none" stroke="#FFFFFF" stroke-opacity=".07" stroke-width="2"/>
  <circle cx="612" cy="300" r="90" fill="none" stroke="#FFFFFF" stroke-opacity=".06" stroke-width="2"/>

  <!-- brand mark -->
  <g>
    <rect x="40" y="40" width="34" height="34" rx="9" fill="#FF7A00"/>
    <rect x="48.5" y="50" width="17" height="12.5" rx="3" fill="#FFFFFF"/>
    <circle cx="53.5" cy="56.2" r="2.3" fill="#FF7A00"/>
    <rect x="57.5" y="54" width="6.5" height="1.9" rx=".9" fill="#FFC79A"/>
    <rect x="57.5" y="57.6" width="4.6" height="1.9" rx=".9" fill="#FFC79A"/>
    <text x="84" y="62.5" fill="#FFFFFF" font-size="15" font-weight="700" letter-spacing=".2">bPlugins</text>
  </g>

  <!-- wordmark -->
  <text x="39" y="150" fill="#FFFFFF" font-size="43" font-weight="800" letter-spacing="-1">Business Card</text>
  <text x="39" y="197" fill="#FFFFFF" font-size="43" font-weight="800" letter-spacing="-1">Block<tspan fill="#FF7A00">.</tspan></text>

  <!-- tagline -->
  <text x="41" y="233" fill="#CFE0FF" font-size="16" font-weight="500">Display your business or personal info,</text>
  <text x="41" y="255" fill="#CFE0FF" font-size="16" font-weight="500">beautifully — in card format.</text>

  <!-- meta row -->
  <g font-size="12" font-weight="600" fill="#BBD3FF">
    <circle cx="44" cy="287" r="2.4" fill="#FF7A00"/>
    <text x="52" y="291">5 card designs</text>
    <circle cx="147" cy="287" r="2.4" fill="#6FA2FF"/>
    <text x="155" y="291">Gutenberg, Elementor &amp; shortcode</text>
  </g>

  <!-- business-card illustration -->
  <g transform="translate(388 92)">
    <rect x="34" y="20" width="196" height="122" rx="14" fill="#FFFFFF" fill-opacity=".15" transform="rotate(-9 132 81)"/>
    <rect x="24" y="30" width="196" height="122" rx="14" fill="#CFE0FF" fill-opacity=".5" transform="rotate(5 122 91)"/>
    <g filter="url(#bcbShadow)">
      <rect x="8" y="14" width="210" height="134" rx="16" fill="url(#bcbCard)" stroke="#E3ECFA" stroke-width="1"/>
      <path d="M8 30a16 16 0 0 1 16-16h178a16 16 0 0 1 16 16v2H8z" fill="#FF7A00"/>
      <circle cx="46" cy="62" r="20" fill="#146EF5"/>
      <text x="46" y="68" text-anchor="middle" fill="#FFFFFF" font-size="15" font-weight="800">BC</text>
      <rect x="76" y="50" width="98" height="11" rx="5.5" fill="#16284F"/>
      <rect x="76" y="68" width="66" height="8" rx="4" fill="#9FB3D1"/>
      <rect x="22" y="96" width="182" height="1.6" rx=".8" fill="#E7EEFA"/>
      <circle cx="28" cy="112" r="3.2" fill="#FF7A00"/>
      <rect x="37" y="109" width="128" height="6" rx="3" fill="#CBD8EE"/>
      <circle cx="28" cy="127" r="3.2" fill="#146EF5"/>
      <rect x="37" y="124" width="104" height="6" rx="3" fill="#CBD8EE"/>
    </g>
  </g>
</svg>`;

export const dashboardBanner = `data:image/svg+xml,${encodeURIComponent( svg )}`;
