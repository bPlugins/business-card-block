import { __, sprintf } from "@wordpress/i18n";
import { applyFilters } from "@wordpress/hooks";

import blocks from "./blocks";
import { gsIcons } from "../Components/GettingStartedTabs";
import { dashboardBanner } from "./dashboardBanner";
import changelogs from "./changelog.json";

const slug = "business-card-block";

export const dashboardInfo = (info) => {
  const {
    version,
    proActive = false,
    adminUrl,
    imagesUrl = "",
    disabledBlocksNonce,
    bcbDisabledBlocks,
  } = info;

  // The shared bPlugins components call this isPremium. Here it only means
  // "Business Card Block Pro is installed", which hides the upgrade links.
  const isPremium = Boolean(proActive);
  const proSuffix = isPremium ? " Pro" : "";

  return {
    // Anything Business Card Block Pro adds for its own screens (see the
    // business_card_block_dashboard_info filter) passes straight through.
    ...info,
    // The blocks manager lists only blocks this install actually has: the
    // card, plus whatever Business Card Block Pro adds once it is installed.
    allBlocks: applyFilters("businessCardBlock.dashboard.blocks", blocks, info),
    disabledBlocks: bcbDisabledBlocks || [],
    disabledBlocksNonce,
    adminUrl,
    // The plugin's own name is a proper noun and stays as it is; only the
    // sentence around it is translated.
    name: `Business Card${proSuffix}`,
    displayName: sprintf(
      /* translators: %s: the plugin name, e.g. "Business Card Block Pro". */
      __("%s - Display Business or Personal Info in Card Format", "business-card-block"),
      `Business Card Block${proSuffix}`
    ),
    description: __(
      "Show off your business card in multiple styles across your pages or posts, making your brand stand out and giving your audience an easy way to remember you.",
      "business-card-block"
    ),
    slug,
    version,
    isPremium,
    // No "Our Plugins" screen: bpl-tools' version installs and activates
    // plugins from the dashboard, which a WordPress.org plugin may not do.
    displayOurPlugins: false,
    tagline: __(
      "Show off your business card in beautiful styles across your pages and posts — no code required.",
      "business-card-block"
    ),
    layoutsLabel: __("Themes", "business-card-block"),
    layouts: [
      __("Default", "business-card-block"),
      __("Minimal QR", "business-card-block"),
      // The designs of this plugin. Themes 4 to 8 are Business Card Block Pro.
      ...[1, 2, 3].map((n) =>
        sprintf(
          /* translators: %d: the theme number, e.g. "Theme 3". */
          __("Theme %d", "business-card-block"),
          n
        )
      ),
    ],
    gettingStartedTabs: [
      {
        key: "shortcode",
        label: __("ShortCode", "business-card-block"),
        icon: gsIcons.shortcode,
        steps: [
          { num: 1, title: __("Create a Business Card", "business-card-block"), body: __("Go to <code>Business Cards → Add New</code>, design your card with the Business Card block, and publish.", "business-card-block"), link: { url: "post-new.php?post_type=bcb", label: __("Add New Card", "business-card-block") } },
          { num: 2, title: __("Copy the Shortcode", "business-card-block"), body: __("From the Business Cards list, copy the <code>[business_card_block id=\"…\"]</code> shortcode for your card.", "business-card-block"), link: { url: "edit.php?post_type=bcb", label: __("View All Cards", "business-card-block") } },
          { num: 3, title: __("Paste It Anywhere", "business-card-block"), body: __("Drop the shortcode into any post, page, widget area, or theme template to render your business card.", "business-card-block") },
        ],
      },
      {
        key: "gutenberg",
        label: __("Gutenberg", "business-card-block"),
        icon: gsIcons.gutenberg,
        steps: [
          { num: 1, title: __("Open the Block Editor", "business-card-block"), body: __("Edit any post or page where you want your business card to appear.", "business-card-block") },
          { num: 2, title: __("Insert the Block", "business-card-block"), body: __("Click <strong>+</strong> (Add block), search for <code>Business Card</code>, and insert it.", "business-card-block") },
          { num: 3, title: __("Configure Inline", "business-card-block"), body: __("Pick a theme and tune options from the sidebar — every change previews live.", "business-card-block") },
        ],
      },
      {
        key: "elementor",
        label: __("Elementor", "business-card-block"),
        icon: gsIcons.elementor,
        steps: [
          { num: 1, title: __("Create a Business Card first", "business-card-block"), body: __("Build the card as a ShortCode entry — it carries the design across editors.", "business-card-block"), link: { url: "post-new.php?post_type=bcb", label: __("Add New Card", "business-card-block") } },
          { num: 2, title: __("Open the Elementor Editor", "business-card-block"), body: __("Edit any page in Elementor where you want the business card.", "business-card-block") },
          { num: 3, title: __("Use the ShortCode Widget", "business-card-block"), body: __("Drop Elementor's ShortCode widget into a section and paste <code>[business_card_block id=\"X\"]</code> — your card renders instantly.", "business-card-block") },
        ],
      },
      {
        key: "theme",
        label: __("Theme / PHP", "business-card-block"),
        icon: gsIcons.theme,
        steps: [
          { num: 1, title: __("Build the Card", "business-card-block"), body: __("Create the ShortCode entry as usual, then copy its ID.", "business-card-block"), link: { url: "edit.php?post_type=bcb", label: __("Manage Cards", "business-card-block") } },
          { num: 2, title: __("Drop into a Template File", "business-card-block"), body: __("In any theme template, call <code>echo do_shortcode('[business_card_block id=\"123\"]');</code> where you want the card.", "business-card-block") },
          { num: 3, title: __("Style if Needed", "business-card-block"), body: __("Wrap the call in your own container to control width, spacing, or background per template.", "business-card-block") },
        ],
      },
    ],
    // Every image ships with the plugin (public/images/ and the inline
    // banner), so opening this screen contacts no other site.
    media: {
      logo: `${imagesUrl}icon-128x128.png`,
      banner: dashboardBanner,
      thumbnail: dashboardBanner,
    },
    pages: {
      org: `https://wordpress.org/plugins/${slug}/`,
      landing: `https://bplugins.com/products/${slug}/`,
      docs: `https://bplugins.com/docs/${slug}/`,
      pricing: `https://bplugins.com/products/${slug}/pricing`,
    },
    freemius: {
      product_id: "21894",
      plan_id: "36556",
    },
    // Generated from readme.txt by scripts/sync-changelog.mjs — do not hand-edit.
    // readme.txt is the canonical changelog; run `npm run changelog` after editing it.
    changelogs,

    // What the separate Pro download adds. Nothing in this plugin is locked.
    proFeatures: [
      __("Five more designs, Themes 4 to 8.", "business-card-block"),
      __("Typography, borders and shadows, and download button styling.", "business-card-block"),
      __("Fourteen ready-made profession card blocks.", "business-card-block"),
      __("Cards for doctors, lawyers, real estate agents, restaurants and salons.", "business-card-block"),
      __("Cards for photographers, trainers, contractors, tutors and founders.", "business-card-block"),
      __("Cards for architects, barbers, vets and car dealers.", "business-card-block"),
      __("Each one with its own layout, colour presets and styling.", "business-card-block"),
    ],

    startButton: {
      label: __("Start Now", "business-card-block"),
      // admin_url() from PHP: right wherever WordPress and its admin live.
      url: `${adminUrl}post-new.php?post_type=bcb`,
    },
  };
};

/**
 * A demo of a design that only Business Card Block Pro has, so the list says
 * which demos the free plugin can make.
 *
 * @param {string} title Design name.
 * @return {string} "<name> (Pro)".
 */
const proDemo = (title) =>
  /* translators: %s: name of a card design. */
  sprintf(__("%s (Pro)", "business-card-block"), title);

export const demoInfo = {
  allInOneLabel: __("See All Demos", "business-card-block"),
  allInOneLink: "https://bblockswp.com/demo/business-card-all-demos/",
  demos: [
    {
      icon: "",
      title: __("Default", "business-card-block"),
      url: "https://bblockswp.com/demo/business-card-default-template/",
    },
    {
      icon: "",
      title: __("Theme 1", "business-card-block"),
      url: "https://bblockswp.com/demo/business-card-template-1/",
    },
    {
      icon: "",
      title: __("Theme 2", "business-card-block"),
      url: "https://bblockswp.com/demo/business-card-template-2/",
    },

    {
      icon: "",
      title: __("Theme 3", "business-card-block"),
      url: "https://bblockswp.com/demo/business-card-template-3/",
    },
    {
      icon: "",
      title: proDemo(__("Theme 4", "business-card-block")),
      url: "https://bblockswp.com/demo/business-card-template-4/",
    },
    {
      icon: "",
      title: proDemo(__("Theme 5", "business-card-block")),
      url: "https://bblockswp.com/demo/business-card-template-5/",
    },
    {
      icon: "",
      title: proDemo(__("Theme 6", "business-card-block")),
      url: "https://bblockswp.com/demo/business-card-template-6/",
    },
    {
      icon: "",
      title: proDemo(__("Theme 7", "business-card-block")),
      url: "https://bblockswp.com/demo/business-card-template-7/",
    },
    {
      icon: "",
      title: proDemo(__("Theme 8", "business-card-block")),
      url: "https://bblockswp.com/demo/business-card-template-8/",
    },
    {
      icon: "",
      title: proDemo(__("Veterinarian Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-veterinarian-block/",
    },
    {
      icon: "",
      title: proDemo(__("Architect / Interior Designer Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-architect-block/",
    },
    {
      icon: "",
      title: proDemo(__("Barber Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-barber-block/",
    },
    {
      icon: "",
      title: proDemo(__("Automotive / Dealer Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-automotive-block/",
    },
    {
      icon: "",
      title: proDemo(__("Educator / Tutor Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-educator-block/",
    },
    {
      icon: "",
      title: proDemo(__("SaaS / Startup Founder Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-sass-block/",
    },
    {
      icon: "",
      title: proDemo(__("Personal Trainer / Fitness Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-personal-trainer-block/",
    },
    {
      icon: "",
      title: proDemo(__("Salon / Beauty Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-salon-card/",
    },
    {
      icon: "",
      title: proDemo(__("Contractor / Trades Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-contractor-block/",
    },
    {
      icon: "",
      title: proDemo(__("Restaurant / Café Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-restaurant-block/",
    },
    {
      icon: "",
      title: proDemo(__("Attorney / Legal Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-attorney-block/",
    },
    {
      icon: "",
      title: proDemo(__("Photographer / Creative Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-photographer-block/",
    },
    {
      icon: "",
      title: proDemo(__("Doctor / Medical Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-doctor-block/",
    },
    {
      icon: "",
      title: proDemo(__("Real Estate Agent Card", "business-card-block")),
      url: "https://bblockswp.com/demo/bcb-real-estate-block/",
    },
  ],
};

/**
 * Screens Business Card Block Pro adds to this dashboard, as
 * [{ path, name, element }]. Empty unless Pro is installed.
 *
 * @param {Object} props Dashboard props.
 * @return {Object[]} Routes.
 */
export const proRoutes = (props) => {
  const routes = applyFilters("businessCardBlock.dashboard.routes", [], props);

  return Array.isArray(routes)
    ? routes.filter((route) => route?.path && route?.element)
    : [];
};

export const pricingInfo = () => ({
  pluginId: 21894,
  planId: 36556,

  licenses: [1, 3, null],
  button: {
    label: __("Buy Now ➜", "business-card-block"),
  },
  featured: {
    selected: 3, // choose from licenses item
  },
});

/**
 * The plans, for the Pricing and Feature Comparison screens.
 *
 * A copy of https://api.bplugins.com/wp-json/bpl/v1/products/21894 with only
 * what those screens read, so they make no request: bpl-tools' PricingBase
 * and FeatureCompareBase take it as `product`. The feature lists are this
 * plugin's own wording. Update the prices here when they change; the checkout
 * always shows the real price.
 *
 * @return {Object} { id, plans: [{ id, name, title, description, pricing?, features }] }
 */
export const productInfo = () => {
  const free = [
    __("Five card designs", "business-card-block"),
    __("Contact details and social icons", "business-card-block"),
    __("Scannable QR code", "business-card-block"),
    __("Downloadable vCard and tap-to-call links", "business-card-block"),
    __("Profile photo and company logo", "business-card-block"),
    __("Card width, height, alignment and colours", "business-card-block"),
    __("Entrance animations", "business-card-block"),
    __("Search engine markup (Schema.org)", "business-card-block"),
    __("Block, shortcode and Elementor widget", "business-card-block"),
  ];

  const pro = [
    __("Five more card designs, Themes 4 to 8", "business-card-block"),
    __("Typography settings", "business-card-block"),
    __("Card borders and shadows", "business-card-block"),
    __("Social icon size and colour", "business-card-block"),
    __("Download button styling", "business-card-block"),
    __("Fourteen profession card blocks", "business-card-block"),
  ];

  const features = (titles) => titles.map((title) => ({ title }));

  return {
    id: "21894",
    plans: [
      { id: "36555", name: "free", title: __("Free", "business-card-block"), description: null, features: features(free) },
      {
        id: "36556",
        name: "pro",
        title: __("Pro", "business-card-block"),
        description: null,
        pricing: [
          { licenses: 1, lifetime: 29 },
          { licenses: 3, lifetime: 79 },
          { licenses: null, lifetime: 199 },
        ],
        features: features([...free, ...pro]),
      },
    ],
  };
};
