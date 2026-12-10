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
 *   filter). Without Pro it renders nothing: no placeholder panel and no badge.
 *   What Pro adds there is said in a PremiumNote instead.
 * - ProCard: the card at the bottom of the settings - the Pro version for free
 *   users, support for Pro users.
 *
 * None of these hold text of their own: the plugin passes it in, so every
 * string is in its own text domain, and says what Pro adds rather than what it
 * "unlocks" (WordPress.org guideline 9).
 *
 * `<ns>` and the Pro check come from ./premium.js.
 */

import { applyFilters } from "@wordpress/hooks";

import { Notice } from "../../../bpl-tools/Components";
import Button from "../../../bpl-tools/Components/Button/Button";
// The look of bpl-tools' AdvertiseCard, without its built-in wording.
import "../../../bpl-tools/ProControls/AdvertiseCard/style.scss";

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
 * Pro supplies the whole panel through the `<ns>.editor.panel.<slot>` filter;
 * without Pro this renders nothing at all - no placeholder panel, no badge. The
 * settings say what Pro adds there in a PremiumNote.
 *
 * @param {Object} props
 * @param {string} props.slot Panel slot name.
 */
export const PremiumOnlyPanel = ({ slot, ...props }) => applyFilters(`${NS}.editor.panel.${slot}`, null, props) || null;

/**
 * The card at the bottom of the block settings: the Pro version for free
 * users, support once Pro is installed.
 *
 * @param {Object} props
 * @param {Object} props.pro         {badge, title, description, button} for free users.
 * @param {Object} props.support     {title, description, button} for Pro users.
 * @param {string} props.supportLink Where the support button goes.
 * @param {string} props.className   Extra class names.
 */
export const ProCard = ({ pro, support, supportLink = "https://bplugins.com/support/", className = "" }) => {
  const premium = hasPro();
  const text = premium ? support : pro;

  return (
    <div className={`bPlAdvertiseCard ${className} ${premium ? "support" : "getPro"}`}>
      {!premium && text.badge && <div className="badge">{text.badge}</div>}

      <h4>{text.title}</h4>
      <p>{text.description}</p>

      <Button variant="primary" href={premium ? supportLink : getPricingUrl()} target="_blank" rel="noopener noreferrer">
        {text.button}
      </Button>
    </div>
  );
};
