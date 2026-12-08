/**
 * Draws the card in its chosen design.
 *
 * This plugin draws the designs listed in src/utils/options.js. Business Card
 * Block Pro, a separate download, adds its own designs - their components
 * through the `bcb.design.themeComponents` filter, their names through
 * `bcb.design.options`. A card saved with a design this install does not draw
 * is shown in the Default design.
 */

import { applyFilters } from "@wordpress/hooks";

import BusinessCardEditor from "../../Backend/theme/BusinessCardEditor";
import Theme3Editor from "../../Backend/theme/Theme3Editor";
import BusinessCard from "../../Frontend/theme/BusinessCard";
import Theme3 from "../../Frontend/theme/Theme3";
import MinimalQr from "../../Frontend/theme/MinimalQr";

const THEME_COMPONENTS = {
  default: { editor: BusinessCardEditor, view: BusinessCard },
  theme1: { editor: BusinessCardEditor, view: BusinessCard },
  theme2: { editor: BusinessCardEditor, view: BusinessCard },
  theme3: { editor: Theme3Editor, view: Theme3 },
  // QR-first layout. Editor and view share one component: it has no inline
  // editing surface of its own, so there is nothing for an editor variant
  // to add.
  minimal_qr: { editor: MinimalQr, view: MinimalQr },
};

/** Every design this install draws, keyed by its slug. */
export const getThemeComponents = () => {
  const components = applyFilters("bcb.design.themeComponents", THEME_COMPONENTS);

  return components && "object" === typeof components ? components : THEME_COMPONENTS;
};

const Theme = ({
  isEditor,
  attributes,
  setAttributes,
  socialActiveIndex,
  setSocialActiveIndex,
  id,
  activeIndex,
  setActiveIndex,
  updateContact,
  device,
}) => {
  const components = getThemeComponents()[attributes.theme] || THEME_COMPONENTS.default;
  const Component = isEditor ? components.editor : components.view;

  return (
    <Component
      attributes={attributes}
      setAttributes={setAttributes}
      id={id}
      socialActiveIndex={socialActiveIndex}
      setSocialActiveIndex={setSocialActiveIndex}
      activeIndex={activeIndex}
      setActiveIndex={setActiveIndex}
      updateContact={updateContact}
      device={device}
    />
  );
};

export default Theme;
