/**
 * Block values that end up inside the block's <style>.
 *
 * Anyone who can edit a post sets the block's attributes, and every visitor's
 * browser then reads the CSS built from them. A value such as
 * `1px} body{display:none} x{` or `red;background:url(https://…)` would
 * otherwise break out of its declaration and restyle the whole page, or make
 * every visitor load a file from another site.
 *
 * - safeStyleAttributes() returns a copy of the attributes, for building CSS
 *   only, in which every string that could leave its CSS declaration is
 *   cleared, at any depth, before Style.js and the bpl-tools CSS helpers see
 *   it. What the block shows is drawn from the original attributes.
 * - cssColor(), cssLength(), cssNumber(), cssOneOf() and cssEasing() check the
 *   values Style.js writes into a declaration itself.
 *
 * The server clears the same values before it prints the attributes, so
 * visitors get clean values either way. The same file is in every bPlugins
 * block with a Pro version.
 */

/** Characters and sequences no CSS value of a block ever needs. */
const BREAKOUT = /[;{}<>\\"'`]|\/\*|\*\/|url\s*\(|expression\s*\(|@import|javascript:/i;

/** Whether a string can safely sit inside one CSS declaration. */
export const isSafeCssValue = (value) => "string" !== typeof value || (value.length <= 300 && !BREAKOUT.test(value));

const clean = (value) => {
  if ("string" === typeof value) {
    return isSafeCssValue(value) ? value : "";
  }

  if (Array.isArray(value)) {
    return value.map(clean);
  }

  if (value && "object" === typeof value) {
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, clean(item)]));
  }

  return value;
};

/**
 * A copy of the block attributes, for building CSS only, with every string
 * that could leave its CSS declaration cleared.
 *
 * @param {Object} attributes Block attributes.
 * @return {Object} A copy, safe to build CSS from.
 */
export const safeStyleAttributes = (attributes = {}) => clean(attributes || {});

/**
 * A CSS colour: hex, rgb()/rgba(), hsl()/hsla(), a custom property, or a
 * colour keyword.
 */
export const cssColor = (value, fallback = "") => {
  const v = "string" === typeof value ? value.trim() : "";

  return /^(#[0-9a-f]{3,8}|(rgba?|hsla?)\(\s*[-\d.%\s,/]+\)|var\(--[\w-]+\)|[a-z]{3,30})$/i.test(v) ? v : fallback;
};

/** A CSS length, `auto` or 0. */
export const cssLength = (value, fallback = "") => {
  const v = "number" === typeof value ? `${value}px` : "string" === typeof value ? value.trim() : "";

  return /^(auto|0|-?\d*\.?\d+(px|%|em|rem|vh|vw|vmin|vmax|ch|ex|pt))$/i.test(v) ? v : fallback;
};

/** A finite number within [min, max]. */
export const cssNumber = (value, fallback, min = -Infinity, max = Infinity) => {
  const n = "number" === typeof value ? value : parseFloat(value);

  return Number.isFinite(n) ? Math.min(max, Math.max(min, n)) : fallback;
};

/** One of a fixed set of keywords. */
export const cssOneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

/** A timing function: a keyword or cubic-bezier() with four numbers. */
export const cssEasing = (value, fallback = "ease") => {
  const v = "string" === typeof value ? value.trim() : "";

  return /^(ease|ease-in|ease-out|ease-in-out|linear|step-start|step-end|cubic-bezier\(\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*,\s*-?[\d.]+\s*\))$/i.test(v) ? v : fallback;
};
