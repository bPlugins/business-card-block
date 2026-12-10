import { __ } from "@wordpress/i18n";
import { cardIcon } from "./icons";

// Links shared by every block row. The docs page covers the whole plugin; the
// base card points at the all-demos showcase.
const docs = "https://bplugins.com/docs/business-card-block/";
const allDemos = "https://bblockswp.com/demo/business-card-all-demos/";

/**
 * The blocks this plugin ships, shown on the dashboard Blocks page.
 *
 * `business/card` is the plugin's one block and always on. Business Card
 * Block Pro, a separate download, lists its own profession blocks here through
 * the `businessCardBlock.dashboard.blocks` filter (see utils/data.js).
 *
 * `name` MUST match the registered block name so enable/disable persistence
 * (bcbDisabledBlocks) lines up with Init.php registration.
 */
export default [
  {
    name: "business/card",
    title: __("Business Card", "business-card-block"),
    icon: cardIcon,
    demo: allDemos,
    docs,
    status: "published",
    required: true,
  },
];
