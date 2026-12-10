<!--
  GENERATED TREE - do not edit here.

  This repository is produced from bPlugins' Business Card Block Pro source by
  scripts/build-free.mjs, so edits made here directly are overwritten the next
  time it runs. Issues and pull requests are welcome: bPlugins applies them to
  that source, and they come back here with the next release.
-->

> This is the source of [Business Card Block](https://wordpress.org/plugins/business-card-block/) as published on WordPress.org.
>
> **Build:** clone this repository and [bpl-tools at v2.2.0](https://github.com/bPlugins/bpl-tools/tree/v2.2.0) side by side in the same folder. Run `npm install --legacy-peer-deps` in `bpl-tools`, whose files resolve their imports from its own `node_modules`, then `npm install` and `npm run build` here. The compiled files land in `build/`.

# Business Card Block — Changelog

<!-- Generated from readme.txt by scripts/sync-changelog.mjs. Do not hand-edit:
     edit readme.txt and run `npm run changelog`. Per-release summary lines
     below are preserved across regeneration. -->

## 2.2.1 — 10 December 2026

### Bug Fixes
- Card sizes and colours written as calc(), clamp(), fit-content, hsl() with degrees or color-mix() show again, and an animation timing of 0 behaves as it did in 2.1.9.

### Tweaks
- Updated Font Awesome Free to 7.3.1, the latest release, which ships WOFF2 font files only, React Router to 7.18.7 and Immer to 11.2.14.
- The Help & Demos list marks the demos of designs that only Business Card Block Pro has with "(Pro)".
- A bookmark to the Help & Demos screen's address in earlier versions opens the screen instead of a "not allowed" message.
- Code added to the plugin's JavaScript hooks under their names before 2.2.0 (bcb.*) still runs.
- Deleting the plugin keeps the Blocks screen setting while Business Card Block Pro is installed, whatever its folder is called.
- No longer ships empty English translation files or unused dashboard styles.
- The readme has an Upgrade Notice and lists all eleven contact types.

## 2.2.0 — 8 December 2026

### Features
- Deleting the plugin removes its cached QR codes, the Blocks screen setting and what earlier versions' opt-in screen stored. Your business cards are kept.

### Bug Fixes
- A card that shows itself through a Shortcode block no longer repeats until the page fails.
- The Start Now button on Help & Demos works when WordPress is installed in a subfolder.
- The Elementor widget lists every card, not only the first 100.
- The plugin no longer fails to load on PHP 7.2 because of a trailing comma in the admin menu code.
- A copy of the plugin without its compiled files, such as GitHub's source download, now shows a notice saying how to get the built plugin instead of stopping with a critical error on its screens.
- Removed a debugging line that wrote the current admin screen to the error log on every admin page.

### Tweaks
- Nothing in this plugin checks for a licence or shows a locked setting. Themes 4 to 8, typography, borders and shadows, Theme 8's header styling, social icon styling, the download button's styling and the fourteen profession card blocks ship only in Business Card Block Pro, a separate download. Where the block settings have a Pro addition, they say so in one line.
- A card saved with a Pro design shows in the Default design when Business Card Block Pro is not active.
- The Help & Demos screen loads nothing from another site. Its logo now ships with the plugin, each demo opens on the demo site in a new tab, and the Pricing and Feature Comparison tabs come with their plan data instead of fetching it.
- Messages about the Pro version now describe what it adds.
- The Font Awesome stylesheet is registered as business-card-block-font-awesome, so another plugin's copy of Font Awesome can no longer take its place.
- Updated Font Awesome Free to 6.7.2, with its smaller WOFF2 font files.
- The plugin's code names now share the business_card_block prefix: its constants, PHP namespace (BusinessCardBlock), hooks, AJAX action, script handles and browser globals. The shortcode is now [business_card_block]; [bcb] keeps working.
- A card post can hold any block, and the editor no longer locks the post once a card is in it. The shortcode shows everything in the card post.
- Style values saved with a card - colours, sizes, alignment and animation timing - are checked before they reach the page's CSS.
- Panels that only Business Card Block Pro fills no longer appear in the block settings; one line in the Card panel says what Pro adds there.
- The Blocks screen setting stores only names of this plugin's blocks.
- The Getting Started steps are built without raw HTML, so a translation can only add bold or code formatting.
- The Help & Demos banner names the five card designs.
- The Business Cards list, the Help & Demos screen and the shortcode's "Copied" message can now be translated.
- The text of the shared bPlugins components on the block and the Help & Demos screen can now be translated.
- A walkthrough video on the Help & Demos screen opens on YouTube in a new tab instead of playing inside the screen.
- Icons and the QR code are checked before they are drawn, so only safe SVG markup reaches the page.
- The card's script on your site's pages no longer loads the block editor, so a page with a card loads less and no longer asks WordPress for the current user on every view.
- The readme lists every outside service the plugin can contact and the third-party libraries it ships, and links to the plugin's public source code with build steps.
- The plugin header now states the WordPress and PHP versions it needs (6.5 and 7.4), so WordPress will not activate it on an older PHP.

### Changes
- Removed - The opt-in screen (Freemius Lite). The plugin no longer asks to share usage data after activation and sends none.
- Removed - The Our Plugins screen.
- Removed - The Black Friday banner, sale page and plugin-row link.

## 2.1.9 — 3 December 2026

### Features
- A Black Friday sale banner on the Dashboard, a sale page and a sale link in the plugin's row on the Plugins screen. Removed again in 2.2.0.

## 2.1.8 — 8 November 2026

### Bug Fixes
- The plugin dashboard can now be translated. Every heading, tab, step and button on the Welcome, Getting Started and Blocks screens was hard-coded English and could not be translated into any language.
- Block names on the dashboard Blocks screen are now translatable, while still matching the registered block they switch on and off.

### Tweaks
- Demo titles, Pro feature descriptions and the pricing button now read from the translation files like the rest of the plugin.
- Updated the Freemius SDK to 2.13.5.

## 2.1.7 — 13 October 2026

### Features
- Phone numbers can now be marked as Mobile, Work, Home or Fax, and the downloaded vCard labels them accordingly instead of exporting every number as a mobile.

### Bug Fixes
- The plugin can now be translated. Every string in the editor and on the card was registered under a text domain the plugin does not declare, so no translation could ever load, in any language.
- Translations are now loaded for all JavaScript. WordPress has no automatic fallback for script translations, and the call that registers them was missing, so translated strings stayed English even where a translation existed.
- Translation files are now named for the plugin's text domain. The previous names could never be found by WordPress, however complete the translation was.
- Two settings labels in the card block were hard-coded in English and could not be translated at all.

### Tweaks
- Fixed the tooling that builds the translation template, which had been writing it under a name and text domain WordPress does not look for.
- The fourteen industry card blocks had been left on an older version number than the plugin itself; all blocks now report the release they ship in.
- Cut roughly 1 MB from every block's editor assets by no longer bundling a code editor the plugin does not use. The download is smaller and the block editor loads less on every page.
- Updated the Freemius SDK to 2.13.4.

## 2.1.6 — 14 September 2026

### Bug Fixes
- The company field in block settings was not being saved, defaulting to "Tech Crop" for all new cards. The default is removed and the field now respects user input.
- Contact rows, particularlyIMO and WeChat, were sometimes shown with an icon even when they had no value. The block now only renders a contact row when there is actual content.

## 2.1.5 — 10 September 2026

### Bug Fixes
- Downloaded vCard files started with a byte-order mark, which made strict address books refuse to import them — iOS Contacts and Windows Contacts among them. The mark is gone and the character encoding is declared on the download itself.
- The QR code Size control had no effect on several card designs, where a built-in size overrode the chosen value. Per-design sizes now act as an upper limit, so the control works on every card.
- Contact rows used different markup in the editor preview than on the published page, so spacing and alignment drifted between the two. Both now render the same structure.
- Admin styles and scripts could be served from a stale browser cache after an update, because the asset version had stopped tracking the plugin version.
- The website exported to the vCard is now a complete URL. A value typed without "https://" was written to the file verbatim, which some address books stored as an unusable link.

## 2.1.4 — 30 August 2026

### Features
- Added QR code sharing (vCard, URL, custom link) generated on the server as SVG with zero client-side JavaScript overhead.
- Added "Reveal" QR display mode with hover/tap/keyboard triggers, customizable corner icon placement, and readable background fallbacks.
- Added "Interactive Flip" QR display mode with 3D card rotation, 9 placement presets, custom positioning, and accessibility respect for reduced motion.
- Added optional label, caption, and center mark (initials or logo) for QR codes, with automatic error correction adjustments.
- Added dedicated contact fields for WhatsApp, Telegram, Skype, IMO, and WeChat.
- Added clickable contact actions (`tel:`, `mailto:`, map links, direct messaging app launches, and copy-to-clipboard for IMO/WeChat).
- Added Schema.org JSON-LD structured data output (Person, Organization, LocalBusiness) with automatic detection and per-card toggles.
- Added "Minimal QR" card layout optimized for clean, QR-first visual presentation.

### Bug Fixes
- Security: Restricted shortcode rendering to prevent unauthorized access to draft, private, password-protected, or non-card post types.
- Security: Enforced protocol allow-lists on social links to prevent cross-site scripting (XSS) via `javascript:` URIs.
- Security: A card's design is now checked on the server as well as in the editor.
- Resolved RFC 2426 compliance issues in vCard exports (line folding, character escaping, structured fields, UTF-8 encoding).
- Unified editor preview and frontend vCard generator to eliminate data mismatch issues.
- Fixed an issue in industry blocks where setting panel text/link inputs wiped existing field values on open.

### Tweaks
- Integrated QR sections directly into card design layouts, respecting local accent colors, corner radii, and responsive sidebars.
- Enhanced downloaded `.vcf` files to include profile photo references and messaging handles.
- Improved typography and layout wrapping for contact/QR text on narrow mobile viewports.
- Added visible focus rings and dedicated screen-reader labels for all interactive contact actions.
- Made the vCard download button label fully customizable.

## 2.1.3 — 5 July 2026

Demo previews and readme screenshots for the fourteen industry-specific card blocks.

### Improvements
- Added demo previews for 14 new industry-specific Business Card blocks
- Added new screenshots to the readme to showcase the latest features and block designs.

## 2.1.2 — 29 June 2026

Shortcode support extended to every child block, and license activation hardened.

### Features
- Add Short Code Support For All Child Blocks

### Bug Fixes
- Improved translations, code documentation and input validation.

## 2.1.1 — 24 June 2026

Release v2.1.1: Global input limit constraints & layout stability fixes

### Improvements
- Global Bug Fix: Added strict max character constraints (50-255 characters) to all inputs across all 15 blocks to prevent layout-breaking text.
- UI Fix: Adjusted the rendering fallback logic for empty social items and empty SVGs to fix object rendering bugs.
- Layout Fix: Enabled safe flex wrapping and word breaks across core elements to preserve geometry under edge cases.
- Stability Fix: Updated text fields, constraints, and inputs directly on native controls.

## 2.1.0 — 23 June 2026

Added 14 new industry-specific Pro Business Card blocks, a completely redesigned admin dashboard with a Welcome page and Blocks Manager, and a dedicated "Business Cards" category in the block inserter for easier organization and management.

### Features
- Added 14 new industry-specific Pro Business Card blocks (Restaurant, Medical, Real Estate, Veterinarian, Architect, Barber, Automotive, Tutor, SaaS Founder, Contractor, Salon, Fitness, Photographer, Legal).

### Improvements
- Redesigned the Admin Dashboard with a modern Welcome page and a new Blocks manager to enable/disable specific cards.
- Grouped all plugin blocks under a dedicated "Business Cards" category in the block inserter.

## 2.0.5 — 11 June 2026

Release v2.0.5: Add Animations, Branding, and fix PCP errors

### Features
- Added High-Performance Animation System with viewport-aware triggering, 5 animation types, and granular controls.
- Added Advanced Branding & Identity System with Overlap/Stack layouts, custom masking, hover effects, and Monochrome mode.

### Improvements
- Improved Responsive Architecture 2.0 with intelligent stacking, identity auto-scaling, and contact word-breaking.
- Enhanced Performance & Stability with compositor-thread optimization and CSS variable engine.

### Bug Fixes
- Fixed Help & Demos dashboard rendering blank by loading its assets on every entry URL and including the required wp-api-fetch dependency.

## 2.0.4 — 2 June 2026

update tags

### Improvements
- update vCard

## 2.0.3 — 23 February 2026

update admin dashboard

### Improvements
- Update Admin Dashboard

## 2.0.2 — 10 February 2026

readme update

### Bug Fixes
- fix header margin issue

## 2.0.1 — 30 December 2025

freemius settings updated

### Bug Fixes
- Bug fix: corrected broken links.

## 2.0.0 — 17 December 2025

readme file updated

### Features
- Added six new themes for improved design and customization.

## 1.0.6 — 14 December 2025

Release version 2.0.0 with new themes and features

### Improvements
- Improve security

## 1.0.5 — 12 February 2025

update readme

### Improvements
- Reduce assets load

## 1.0.4 — 10 April 2023

update v 1.0.5

### Features
- Add translate feature

## 1.0.3 — 17 July 2022

update v 1.0.4

### Bug Fixes
- Fix Width

## 1.0.2 — 10 May 2022

update v 1.0.3

### Bug Fixes
- Fix HTML Render

## 1.0.1 — 17 April 2022

update v 1.0.2

### Bug Fixes
- Fix CSS issue

## 1.0.0 — 12 April 2022

update v 1.0.1

### Improvements
- Initial Release.
