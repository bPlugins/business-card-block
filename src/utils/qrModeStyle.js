/**
 * Per-card CSS for the two interactive QR presentations.
 *
 * Both of them need surfaces that look like the card they belong to — the back
 * of a flip, and the overlay a reveal expands into. Rather than hard-coding a
 * treatment, this reuses the card's own attributes and the same bpl-tools
 * helpers that style the front, so a minimal card gets a minimal surface and a
 * coloured card gets its own colour.
 *
 * Returns '' for the standard display, so a card that never opted in emits
 * byte-identical CSS to before any of this existed.
 */

import {
  getBackgroundCSS,
  getBorderCSS,
  getShadowCSS,
} from "../../../bpl-tools/utils/getCSS";

import { safeStyleAttributes, cssLength } from "./cssSafe";

/** Flip back-face placement presets, as flexbox alignment. */
const PRESETS = {
  "top-left": ["flex-start", "flex-start"],
  "top-center": ["flex-start", "center"],
  "top-right": ["flex-start", "flex-end"],
  "center-left": ["center", "flex-start"],
  center: ["center", "center"],
  "center-right": ["center", "flex-end"],
  "bottom-left": ["flex-end", "flex-start"],
  "bottom-center": ["flex-end", "center"],
  "bottom-right": ["flex-end", "flex-end"],
};

/**
 * Clamp a percentage.
 *
 * @param {number} n Raw value.
 * @return {number} 0-100.
 */
const pct = (n) => Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

/**
 * Whether a colour value would let the card's own content show through.
 *
 * The default theme ships a transparent background, so an overlay taking that
 * value verbatim would leave the name and contacts legible underneath the code.
 *
 * @param {string} color Raw colour.
 * @return {boolean} True when the value is see-through or absent.
 */
const isSeeThrough = (color) => {
  if (!color || typeof color !== "string") {
    return true;
  }

  const c = color.trim().toLowerCase();

  if (!c || "transparent" === c) {
    return true;
  }

  // #rgba / #rrggbbaa with a low alpha, e.g. the "#0000" default.
  if (/^#([0-9a-f]{4}|[0-9a-f]{8})$/.test(c)) {
    const alpha = 5 === c.length ? c.slice(4) + c.slice(4) : c.slice(7);
    return parseInt(alpha, 16) < 200;
  }

  if (c.startsWith("rgba") || c.startsWith("hsla")) {
    const parts = c.split(",");
    return parseFloat(parts[parts.length - 1]) < 0.8;
  }

  return false;
};

/**
 * The card's box, reused for an interactive surface.
 *
 * @param {Object} attributes Block attributes.
 * @return {{width: string, height: string, radius: string, shadow: string, bg: string}}
 */
const cardBox = (attributes) => {
  const { background, border, shadow, width, businessCard = {} } = attributes;
  const auto = ["0px", "0%", "0em", "0rem", "", undefined, null];

  return {
    width: auto.includes(width) ? "auto" : cssLength(width, "auto"),
    height: auto.includes(businessCard.height) ? "auto" : cssLength(businessCard.height, "auto"),
    radius: getBorderCSS(border),
    shadow: getShadowCSS(shadow),
    bg: getBackgroundCSS(background),
    seeThrough: isSeeThrough(background && background.color),
  };
};

/**
 * CSS for the flip presentation.
 *
 * @param {Object} qr       QR settings.
 * @param {Object} box      Card box values.
 * @param {string} selector Card id selector.
 * @return {string} CSS.
 */
const flipCSS = (qr, box, selector) => {
  let css = `
${selector} .bcb-flip-backCard{
${box.bg}
${box.radius}
box-shadow: ${box.shadow};
width: ${box.width};
min-height: ${box.height};
}`;

  const position = qr.backPosition || "center";

  if ("custom" === position) {
    const x = pct(qr.backX);
    const y = pct(qr.backY);

    // Percentage offset with a matching negative translate: the panel lands
    // anywhere inside the face and cannot overflow it, at any card size.
    css += `
${selector} .bcb-flip-backInner{ display: block; position: relative; }
${selector} .bcb-flip-backInner > .bcb-qr{
position: absolute;
left: ${x}%;
top: ${y}%;
transform: translate(-${x}%, -${y}%);
margin: 0;
}`;
  } else {
    const [alignItems, justifyContent] = PRESETS[position] || PRESETS.center;
    css += `
${selector} .bcb-flip-backInner{ align-items: ${alignItems}; justify-content: ${justifyContent}; }`;
  }

  return css;
};

/**
 * CSS for the reveal presentation.
 *
 * The overlay has to obscure the card content behind the code, so a card with a
 * see-through background gets a solid light ground instead of its own — which is
 * also what the code needs to scan.
 *
 * @param {Object} qr       QR settings.
 * @param {Object} box      Card box values.
 * @param {string} selector Card id selector.
 * @return {string} CSS.
 */
const revealCSS = (qr, box, selector) => `
${selector} .bcb-reveal-panel{
${box.seeThrough ? "background: #fff;" : box.bg}
${box.radius}
}
${selector} .bcb-reveal-trigger{
${box.radius}
}`;

/**
 * Build the presentation CSS for one card.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} selector   The card's unique id selector.
 * @return {string} CSS, or '' for the standard display.
 */
export const qrModeCSS = (rawAttributes = {}, selector = "") => {
  // Author-set values: only ones that stay inside their declaration (cssSafe.js).
  const attributes = safeStyleAttributes(rawAttributes);
  const { qr = {} } = attributes;

  if (!selector || !qr.enable) {
    return "";
  }

  const box = cardBox(attributes);

  if ("flip" === qr.display) {
    return flipCSS(qr, box, selector);
  }

  if ("reveal" === qr.display) {
    return revealCSS(qr, box, selector);
  }

  return "";
};

export default qrModeCSS;
