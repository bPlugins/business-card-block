/**
 * How the block settings show what the Pro version adds.
 *
 * The same in every bPlugins block with a Pro version, after Advanced Post
 * Block: the free settings list only what the free plugin draws, and never a
 * locked, disabled or blurred Pro control, a lock icon or an upgrade pop-up.
 *
 * - PremiumNote: one line of text at the end of a panel naming what Pro adds
 *   there - "X, Y and Z are available in the Premium version."
 * - ProSlot: the point in a panel where Pro, when it is installed, puts its own
 *   controls (`<ns>.editor.<name>` filter). Empty here.
 * - PremiumOnlyPanel: a panel that exists only in Pro (`<ns>.editor.panel.<slot>`
 *   filter). Without Pro, a closed panel with a Premium badge holding a short
 *   description and a link to the plans - no controls.
 *
 * `<ns>` and the Pro check come from ./premium.js.
 */

import { applyFilters } from "@wordpress/hooks";
import { PanelBody } from "@wordpress/components";

import { Notice } from "../../../bpl-tools/Components";
// Straight from their modules: the ProControls barrel also carries the locked
// controls and the upgrade pop-up, which this plugin never uses.
import PremiumBadge from "../../../bpl-tools/ProControls/PremiumPanel/PremiumBadge";
import PremiumPanel from "../../../bpl-tools/ProControls/PremiumPanel";

import { NS, hasPro, getPricingUrl } from "./premium";

/**
 * What the Pro version adds to a panel, in one line of text.
 *
 * Plain text, not a control: nothing to click, nothing switched off. Not shown
 * once Pro is installed, since its own controls are then in the panel.
 */
export const PremiumNote = ({ children, className = "mt10" }) =>
  hasPro() ? null : (
    <Notice className={className} status="premium" isIcon={true}>
      {children}
    </Notice>
  );

/**
 * Controls the Pro version adds at this point of a panel.
 *
 * This plugin has none to put here: it renders whatever the
 * `<ns>.editor.<name>` filter returns, or its children when nothing does.
 *
 * @param {Object} props
 * @param {string} props.name     Slot name.
 * @param {Node}   props.children What to show when nothing is added.
 */
export const ProSlot = ({ name, children = null, ...props }) =>
  applyFilters(`${NS}.editor.${name}`, null, props) || children;

/**
 * A panel that exists only in the Pro version.
 *
 * Pro supplies the whole panel through the `<ns>.editor.panel.<slot>` filter.
 * Without it this is a closed panel holding a short description and a link to
 * the plans - no controls.
 *
 * @param {Object} props
 * @param {string} props.slot        Panel slot name.
 * @param {string} props.title       Panel title.
 * @param {string} props.description What the Pro panel does.
 * @param {string} props.className   Panel class names.
 */
export const PremiumOnlyPanel = ({ slot, title, description, className = "bPlPanelBody", ...props }) => {
  const panel = applyFilters(`${NS}.editor.panel.${slot}`, null, props);

  if (panel) {
    return panel;
  }

  if (hasPro()) {
    return null;
  }

  return (
    <PanelBody
      className={className}
      title={
        <>
          {title} <PremiumBadge />
        </>
      }
      initialOpen={false}
    >
      <PremiumPanel title={title} description={description} pricingUrl={getPricingUrl()} />
    </PanelBody>
  );
};
