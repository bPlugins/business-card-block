/**
 * QR panel design tokens, derived from the card's own styles.
 *
 * The QR section must not look like a widget dropped onto the card, so it
 * takes no colours, radii or shadows of its own. Instead each card emits these
 * custom properties from the attributes it already has — the accent comes from
 * the contact-icon colour, the radius from the card's border radius, the label
 * colour from the title colour — and the static rules in card-shared.scss
 * consume them. One stylesheet, fifteen blocks, every theme.
 */

import { safeStyleAttributes, cssColor } from "./cssSafe";


/**
 * First numeric value in a CSS length, in px.
 *
 * Border radius arrives as "16px", 16, "1rem" or a four-value shorthand
 * depending on which control wrote it.
 *
 * @param {string|number} value    Raw length.
 * @param {number}        fallback Value to use when nothing parses.
 * @return {number} Pixels.
 */
const px = (value, fallback) => {
  if (typeof value === "number" && isFinite(value)) {
    return value;
  }

  if (typeof value === "string") {
    const match = value.trim().match(/^(-?[\d.]+)\s*(px|rem|em)?/);
    if (match) {
      const n = parseFloat(match[1]);
      if (isFinite(n)) {
        // rem/em on a card are ~16px; close enough for a corner radius.
        return match[2] === "rem" || match[2] === "em" ? n * 16 : n;
      }
    }
  }

  return fallback;
};

/**
 * Pick the first non-empty colour from a list of candidates.
 *
 * @param {...string} candidates Colour values in preference order.
 * @return {string} A colour, or '' when every candidate was empty.
 */
const firstColor = (...candidates) => {
  for (const c of candidates) {
    if (typeof c === "string" && c.trim() && c.trim() !== "#0000") {
      return c.trim();
    }
  }
  return "";
};

/**
 * Build the QR custom-property block for one card.
 *
 * @param {Object} attributes Block attributes.
 * @param {string} selector   Selector the properties are attached to.
 * @return {string} CSS, or '' when the card has no QR.
 */
export const qrStyleCSS = (attributes = {}, selector = "") => {
  // Author-set values: only ones that stay inside their declaration (cssSafe.js).
  const { qr = {}, border, contactIconColors = {}, nameColor, titleColor, contactTextColor } = safeStyleAttributes(attributes);

  if (!qr?.enable || !selector) {
    return "";
  }

  // The contact-icon chip is the card's established accent pair, so the QR
  // panel reuses it rather than introducing a colour.
  const accent = cssColor(firstColor(contactIconColors.bg, contactIconColors.color, nameColor, titleColor), "currentColor");
  const label = cssColor(firstColor(titleColor, contactTextColor, nameColor), "currentColor");

  // A hair tighter than the card itself, the way a nested panel should be.
  const cardRadius = px(border?.radius, 14);
  const panelRadius = Math.max(6, Math.min(28, cardRadius === 0 ? 10 : cardRadius - 2));

  const size = px(qr?.size, 140);

  const css = `
${selector}{
--bcb-qr-accent: ${accent};
--bcb-qr-label: ${label};
--bcb-qr-radius: ${panelRadius}px;
--bcb-qr-size: ${size}px;
}`;


  return css;
};


export default qrStyleCSS;
