/**
 * The editor variant of each built-in design, next to its published card in
 * ../../Common/theme/theme.js.
 *
 * Only the editor loads this (Edit.js), so the front-end script carries none of
 * the editing components - nor the block editor they need, which on the front
 * end would also ask WordPress for the current user on every page view.
 * Business Card Block Pro adds its designs' editor variants the same way.
 */
import { addFilter } from "@wordpress/hooks";

import BusinessCardEditor from "./BusinessCardEditor";
import Theme3Editor from "./Theme3Editor";

const EDITORS = { default: BusinessCardEditor, theme1: BusinessCardEditor, theme2: BusinessCardEditor, theme3: Theme3Editor };

addFilter(
  "businessCardBlock.design.themeComponents",
  "business-card-block/editor-themes",
  (components) => ({
    ...components,
    ...Object.fromEntries(Object.entries(EDITORS).map(([theme, editor]) => [theme, { ...components[theme], editor }])),
  }),
  5
);
