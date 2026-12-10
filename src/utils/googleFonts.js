import { setGoogleFonts } from "../../../bpl-tools/utils/googleFonts";

/**
 * Google Fonts stay off in the WordPress.org plugin: it has no Typography
 * settings, so nothing in it can choose a Google font. Business Card Block Pro,
 * which adds those settings, prints window.businessCardBlockGoogleFonts = true before every
 * card block's editor and view script from its own PHP, and a font chosen
 * there then loads from Google.
 *
 * Every script bundles its own copy of bpl-tools, so each block's Style.js
 * calls this before it builds any card CSS.
 */
export const applyGoogleFonts = () => setGoogleFonts(true === window.businessCardBlockGoogleFonts);
