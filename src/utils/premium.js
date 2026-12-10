/**
 * Business Card Block Pro detection.
 *
 * Business Card Block Pro is a separate download. When it is installed and
 * active it loads its own scripts, which report themselves through the
 * `businessCardBlock.pro.active` filter and add the Pro designs and controls through the
 * other `businessCardBlock.*` filters. This plugin holds no licence check and draws no Pro
 * control: the answer here only decides whether the block settings carry the
 * one-line "available in the Premium version" notes.
 *
 * The same file, with its own namespace, is in every bPlugins block that has a
 * Pro version. See ./premiumUI.js for the parts of the block settings it drives.
 */

import { applyFilters } from "@wordpress/hooks";

/* global businessCardBlockPricingUrl */

/** Prefix of this plugin's filters: `businessCardBlock.pro.active`, `businessCardBlock.editor.<slot>`, ... */
export const NS = "businessCardBlock";

export const hasPro = () => Boolean(applyFilters(`${NS}.pro.active`, false));

export const PRICING_URL = "https://bplugins.com/products/business-card-block/pricing";

/** Where the "Get Pro" links point; set by includes/rootPlugin/Enqueue.php. */
export const getPricingUrl = () => {
  try {
    if ("undefined" !== typeof businessCardBlockPricingUrl && businessCardBlockPricingUrl) {
      return businessCardBlockPricingUrl;
    }
  } catch (e) {
    // Fall through to the public product page.
  }

  return window?.businessCardBlockPricingUrl || PRICING_URL;
};
