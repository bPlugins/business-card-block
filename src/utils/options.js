import { __ } from "@wordpress/i18n";
import { applyFilters } from "@wordpress/hooks";

// Order matters: it is the order of the Contact Type dropdown. Keep it in step
// with the PHP registry in includes/Card/Contacts.php, which owns the actual
// link formats — this list only supplies labels.
export const contactTypeOptions = [
  { label: __("Address", "business-card-block"), value: "address" },
  { label: __("Company", "business-card-block"), value: "company" },
  { label: __("Phone", "business-card-block"), value: "phone" },
  { label: __("Email", "business-card-block"), value: "email" },
  { label: __("Website", "business-card-block"), value: "website" },
  { label: __("WhatsApp", "business-card-block"), value: "whatsapp" },
  { label: __("Telegram", "business-card-block"), value: "telegram" },
  { label: __("Skype", "business-card-block"), value: "skype" },
  { label: __("IMO", "business-card-block"), value: "imo" },
  { label: __("WeChat", "business-card-block"), value: "wechat" },
  { label: __("Others", "business-card-block"), value: "others" },
];

// What each type expects in the Text field, shown as inline help so users do
// not have to guess whether to paste a URL or a handle.
export const contactTypeHelp = {
  address: __("A street address. Links to a map search.", "business-card-block"),
  company: __("Company or organization name.", "business-card-block"),
  phone: __("Digits, with or without a country code. Becomes a tel: link.", "business-card-block"),
  email: __("An email address. Becomes a mailto: link.", "business-card-block"),
  website: __("A full URL. http:// or https:// only.", "business-card-block"),
  whatsapp: __("A phone number in international format, or a wa.me link.", "business-card-block"),
  telegram: __("A @username or a t.me link.", "business-card-block"),
  skype: __("A Skype name or live: ID. Opens a Skype chat.", "business-card-block"),
  imo: __("IMO has no web link, so this shows as a copyable ID.", "business-card-block"),
  wechat: __("WeChat has no web link, so this shows as a copyable ID.", "business-card-block"),
  others: __("Free text. Linked only if it is a valid URL.", "business-card-block"),
};

// Human labels for the subtype keys PHP publishes. The keys themselves live in
// the contact registry, so this map only has to name them.
const subtypeLabels = {
  cell: __("Mobile", "business-card-block"),
  work: __("Work", "business-card-block"),
  home: __("Home", "business-card-block"),
  fax: __("Fax", "business-card-block"),
};

/**
 * Subtype choices for one contact type, e.g. a phone's Mobile/Work/Home/Fax.
 *
 * The list comes from the same registry the vCard exporter reads, so the
 * dropdown cannot offer a value the export would ignore. Types with no
 * subtypes return an empty array, and the caller hides the control.
 *
 * @param {string} type Contact type slug.
 * @return {{label: string, value: string}[]} Options for SelectControl.
 */
export const subtypeOptions = (type) =>
  (window.businessCardBlockContactTypes?.[type]?.subtypes || [])
    .filter((key) => subtypeLabels[key])
    .map((key) => ({ label: subtypeLabels[key], value: key }));

export const qrSourceOptions = [
  { label: __("Contact details (vCard)", "business-card-block"), value: "vcard" },
  { label: __("This page's URL", "business-card-block"), value: "url" },
  { label: __("Custom URL", "business-card-block"), value: "custom" },
];

export const qrEccOptions = [
  { label: __("Low — smallest code", "business-card-block"), value: "L" },
  { label: __("Medium (recommended)", "business-card-block"), value: "M" },
  { label: __("Quartile", "business-card-block"), value: "Q" },
  { label: __("High — most robust", "business-card-block"), value: "H" },
];


export const qrBadgeOptions = [
  { label: __("None", "business-card-block"), value: "none" },
  { label: __("Initials", "business-card-block"), value: "initials" },
  { label: __("Company logo", "business-card-block"), value: "logo" },
];

export const schemaTypeOptions = [
  { label: __("Automatic", "business-card-block"), value: "auto" },
  { label: __("Person", "business-card-block"), value: "person" },
  { label: __("Organization", "business-card-block"), value: "organization" },
  { label: __("Local Business", "business-card-block"), value: "localbusiness" },
  { label: __("None", "business-card-block"), value: "none" },
];

export const aligns = [
  {
    label: __("Left", "business-card-block"),
    value: "start",
    icon: "editor-alignleft",
  },
  {
    label: __("Center", "business-card-block"),
    value: "center",
    icon: "editor-aligncenter",
  },
  {
    label: __("Right", "business-card-block"),
    value: "end",
    icon: "editor-alignright",
  },
];

export const generalStyleTabs = [
  { name: "general", title: __("General", "business-card-block") },
  { name: "style", title: __("Style", "business-card-block") },
];


/**
 * The choices for each design setting on this install.
 *
 * Read them through getOptions(): Business Card Block Pro, a separate
 * download, adds its own designs - and the components and CSS that draw them -
 * through the `businessCardBlock.design.options` filter.
 */
const OPTIONS = {
  // The Design select in the block settings.
  themes: [
    { label: __("Default", "business-card-block"), value: "default" },
    { label: __("Minimal QR", "business-card-block"), value: "minimal_qr" },
    { label: __("Theme 1", "business-card-block"), value: "theme1" },
    { label: __("Theme 2", "business-card-block"), value: "theme2" },
    { label: __("Theme 3", "business-card-block"), value: "theme3" },
  ],

  // The design picker in the block toolbar.
  previews: [
  { label: "Default", value: "default", img: "", height: "auto", width: "160px" },
  { label: "Minimal QR", value: "minimal_qr", img: "", height: "auto", width: "160px" },
  { label: "Theme 1", value: "theme1", img: "", height: "auto", width: "160px" },
  { label: "Theme 2", value: "theme2", img: "", height: "auto", width: "160px" },
  { label: "Theme 3", value: "theme3", img: "", height: "auto", width: "160px" },
  ],
};

/**
 * The choices available for one design setting on this install.
 *
 * @param {string} key One of the OPTIONS keys, e.g. "themes".
 * @return {Array} `{ label, value }` entries.
 */
export const getOptions = (key) => {
  const base = OPTIONS[key] || [];
  const list = applyFilters("businessCardBlock.design.options", base, key);

  return Array.isArray(list) ? list : base;
};

/**
 * A stored value if this install can draw it, otherwise the fallback.
 *
 * Plain validation: a card can carry a design nothing here knows - saved by a
 * newer version, or by an add-on that is no longer active - and it is better
 * drawn in the Default design than not at all.
 *
 * @param {string} key      One of the OPTIONS keys.
 * @param {string} value    Stored value.
 * @param {string} fallback Value to use instead.
 * @return {string} A value this install draws.
 */
export const knownOption = (key, value, fallback) =>
  getOptions(key).some((option) => option.value === value) ? value : fallback;

/** The card as this install draws it: an unknown design becomes Default. */
export const withKnownTheme = (attributes) => {
  const theme = knownOption("themes", attributes?.theme, "default");

  return theme === attributes?.theme ? attributes : { ...attributes, theme };
};

// How the QR is presented. "standard" is the existing in-flow panel and stays
// the default, so nothing changes for a card that never opens this control.
export const qrDisplayOptions = [
  { label: __("Standard — in the card", "business-card-block"), value: "standard" },
  { label: __("Interactive flip — on the back", "business-card-block"), value: "flip" },
  { label: __("Reveal — a corner icon opens the code", "business-card-block"), value: "reveal" },
];

// Where the small trigger glyph sits on the card in reveal mode.
export const qrTriggerPositionOptions = [
  { label: __("Top right", "business-card-block"), value: "top-right" },
  { label: __("Top left", "business-card-block"), value: "top-left" },
  { label: __("Bottom right", "business-card-block"), value: "bottom-right" },
  { label: __("Bottom left", "business-card-block"), value: "bottom-left" },
];

// Placement on the back of a flip card. The QR is the whole subject of that
// face, so there is nothing for it to collide with.
export const qrBackPositionOptions = [
  { label: __("Centre", "business-card-block"), value: "center" },
  { label: __("Top left", "business-card-block"), value: "top-left" },
  { label: __("Top centre", "business-card-block"), value: "top-center" },
  { label: __("Top right", "business-card-block"), value: "top-right" },
  { label: __("Centre left", "business-card-block"), value: "center-left" },
  { label: __("Centre right", "business-card-block"), value: "center-right" },
  { label: __("Bottom left", "business-card-block"), value: "bottom-left" },
  { label: __("Bottom centre", "business-card-block"), value: "bottom-center" },
  { label: __("Bottom right", "business-card-block"), value: "bottom-right" },
  { label: __("Custom", "business-card-block"), value: "custom" },
];
