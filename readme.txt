=== Business Card Block ===
Contributors: bplugins, abuhayat, asadsuzan
Donate link: https://www.buymeacoffee.com/abuhayat
Tags: business card, vcard, qr code, contact card, gutenberg block
Requires at least: 6.5
Tested up to: 7.2
Stable tag: 2.2.1
Requires PHP: 7.4
License: GPLv3 or later
License URI: https://www.gnu.org/licenses/gpl-3.0.html

Build a digital business card with a scannable QR code, a downloadable vCard and tap-to-call contact links. No CSS needed.

== Description ==

Your contact details are probably sitting on your site as plain text. Someone who wants to call you has to select the number, copy it, switch apps and paste it. Most people will not bother.

**Business Card Block** turns that block of text into a card people can act on. Phone numbers become one tap to call. Email addresses open the mail app. A QR code lets a visitor point a phone camera at the screen and save your whole contact at once, and a Save Contact button hands them a proper `.vcf` file.

You build the card in the WordPress block editor, and place it with a block, a shortcode, or the Elementor widget — whichever suits the page.

= Who it is for =

* **Freelancers and consultants** who want a shareable contact card rather than a contact form.
* **Local businesses** — clinics, salons, restaurants, trades — where the goal is a phone call.
* **Agencies** building profile pages and staff pages for clients.
* **Link-in-bio and about pages** that need scan-to-save instead of a row of icons.

= A card visitors can use, not just read =

Phone, email, website and address rows become real actions: `tel:`, `mailto:` and a map link. WhatsApp, Telegram and Skype open the right app. IMO and WeChat publish no web link of their own, so those show a copy button instead of a broken one.

Every action is a proper link or button with a screen-reader label and a visible focus ring, so keyboard and screen-reader visitors get the same card everyone else does.

= A QR code that saves the contact =

By default the code carries your details as a vCard, so scanning it offers to add you to the phone's address book immediately — no browser step in between. You can point it at the page's own URL or a custom link instead.

The code is generated on your server as a sharp SVG and cached, so no QR JavaScript library is loaded for your visitors.

= Or keep the code out of the way until it is wanted =

The QR does not have to sit in the layout. Two interactive presentations keep the card focused on who you are, and bring the code forward only when someone wants it:

* **Reveal** puts a small QR icon in a corner of the card. Hovering it opens the code across the whole card, and a close button returns to your details. Choose which corner the icon sits in.
* **Interactive Flip** gives the card a second side. The front stays exactly as it is and the code moves to the back, positioned wherever you like from nine presets or placed by hand.

Both take their background, corners and shadow from the card they belong to, so the new surface looks like the same card rather than a panel dropped on top. Both work on hover, on tap, and from the keyboard, and both respect the reduced-motion setting.


= A vCard file that actually imports =

The downloaded `.vcf` follows the vCard 3.0 spec — correct line endings, proper escaping, structured name and address fields, and full UTF-8 — so accented and non-Latin names arrive intact in iOS Contacts, Google Contacts and Outlook.

= Readable by search engines =

Each card can output Schema.org structured data describing the name, job title, employer, phone, email, website and address. Leave it on Automatic, or choose Person, Organization or Local Business yourself. You can switch it off per card if an SEO plugin already covers that page.

= Design it without writing CSS =

Choose one of five layouts, then set widths, padding, alignment, backgrounds and text and icon colours from the block sidebar. Add a profile photo and a company logo with mask shapes and shadow styles, and switch on entrance animations with control over duration, delay and stagger.

= Everything in this plugin is free =

Nothing in Business Card Block is locked, limited or time-limited, and it contains no licence check.

* One Business Card block with five layouts: Default, Minimal QR and Themes 1 to 3.
* Name, job title, company, tagline, profile photo and company logo.
* Eleven contact types: Address, Phone, Email, Website, WhatsApp, Telegram, Skype, IMO, WeChat, Company, and a free-form option.
* Clickable contact actions, with copy-to-clipboard for the apps that have no web link.
* QR code with a choice of what it encodes, plus size, error-correction level, an optional label and caption, and an optional centre mark using your initials or logo.
* Three QR presentations: standard, inside the card; a corner icon that opens the code over the whole card; or an interactive flip that turns the card over — each with its own placement options.
* Downloadable `.vcf` file with an editable button label.
* Schema.org output with a choice of Person, Organization or Local Business.
* Shortcode support, including attributes for reusing one card with a different design or contact value.
* An Elementor widget, loaded only when Elementor is active.
* Five entrance animations — Reveal, Slide, Flip, Polaroid and Zoom — with duration, delay, stagger and easing controls.
* Backgrounds using solid colours, gradients or images, plus padding, alignment, separators and Theme 3's sidebar background.
* Colours for the name, title, company, tagline and contact text, and contact icon sizes and colours.
* Five avatar mask shapes (circle, squircle, hexagon, blob, diamond), three shadow styles, a zoom hover effect, a monochrome mode for the logo, and overlap or stack branding layouts.
* A Business Cards screen for managing saved cards, and a blocks manager for turning individual card blocks on and off.

== Business Card Block Pro ==

Business Card Block Pro is a separate download from bPlugins. It adds more designs and finer styling to the Business Card:

* **Themes 4 to 8**, five more layouts.
* **Typography** for the name, title, company, tagline and contact text — family, size, weight and spacing, with separate desktop, tablet and mobile sizes.
* **Borders, radius and box shadows** on the card.
* **Section styling** for its own layouts — Theme 8's header and top background, and the decorative shape colours of Themes 4 to 7.
* **Social icon styling** — size and colour.
* **Download button styling** — position, typography, colours, border, radius and padding.

And fourteen profession card blocks — each one a purpose-built version of the Business Card, with its own layout and colour presets:

* **Real Estate Agent** — realtors and brokers.
* **Doctor / Medical** — physicians, dentists and clinics.
* **Restaurant / Café** — restaurants, cafés, bakeries and chefs.
* **Photographer / Creative** — photographers, videographers and studios.
* **Architect** — a Swiss-minimalist card for architects and interior designers.
* **Barber** — a vintage card for barbershops and men's grooming.
* **Veterinarian** — a botanical card for vets, clinics and pet-care providers.
* **Automotive / Dealer** — sales consultants, repair shops, detailers and mobile mechanics.
* **Educator / Tutor** — private tutors, test-prep coaches and language teachers.
* **SaaS / Startup Founder** — founders, product managers and tech consultants.
* **Personal Trainer / Fitness** — trainers, online coaches, gyms and studios.
* **Contractor / Trades** — builders, plumbers, electricians, roofers and home services.
* **Salon / Beauty** — hairstylists, nail techs, estheticians and day spas.
* **Attorney / Legal** — law firms, solo attorneys and legal counsel.

None of this is part of this plugin, whose block settings name the Pro additions in one line where they apply. Everything listed above under "Everything in this plugin is free" stays free, with or without Pro.

[**Product page**](https://bplugins.com/products/business-card-block/) | [**Documentation**](https://bplugins.com/docs/business-card-block/) | [**Pricing**](https://bplugins.com/products/business-card-block/pricing) | [**Support**](https://bplugins.com/support/) | [**Live demos**](https://bblockswp.com/demo/business-card-all-demos/)

== Installation ==

= From the block editor =
1. Go to **Plugins → Add New** and search for **Business Card Block**.
2. Install and activate it.
3. Edit any post or page, add the **Business Card** block, and fill in your details.

= Upload a zip =
1. Download the plugin zip file.
2. Go to **Plugins → Add New → Upload Plugin**, choose the file, and click **Install Now**.
3. Activate the plugin.

= Manually =
1. Upload the plugin folder to `/wp-content/plugins/`.
2. Activate it from the **Plugins** menu.

= Using the shortcode =
1. Go to **Business Cards** in the admin menu and create a card.
2. Copy its shortcode from the **ShortCode** column, for example `[business_card_block id="12"]`. The shorter `[bcb id="12"]` that earlier versions gave still works.
3. Paste it into any post, page or widget area — or call `echo do_shortcode( '[business_card_block id="12"]' );` in a template file.

= Using the Elementor widget =
1. Edit a page with Elementor.
2. Search the widget panel for **Business Card**.
3. Drag it in, then either choose a saved card or fill in the details in the widget panel.

== Frequently Asked Questions ==

= Do I need to know CSS? =

No. Layouts, colours, spacing, backgrounds and animations are all set from the block sidebar, and with Business Card Block Pro so are typography, borders and shadows.

= What does the QR code contain? =

By default it encodes your contact details as a vCard, so scanning it with a phone camera offers to save you to the address book straight away. You can switch it to encode the page's own URL or a custom link instead.


= Does the QR code have to take up space on the card? =

No. Set the QR display to Reveal and a small icon sits in a corner instead, opening the code over the whole card when someone hovers, taps or focuses it — with a close button to go back. Interactive Flip is the other option: the card turns over and the code lives on the back. Either way the front keeps its existing design, and existing cards are unaffected unless you switch one of these on.
= Does the QR code slow my site down? =

No. It is generated on your server as an SVG and cached, so no QR JavaScript library is loaded for visitors.

= Will the downloaded .vcf file work on iPhone and Android? =

Yes. It follows the vCard 3.0 spec, including correct line endings, escaping and UTF-8, so accented and non-Latin names import intact.

= Can I use it without the block editor? =

Yes. Every saved card has a shortcode you can paste into a post, page, widget area or template file, and there is an Elementor widget if you build with Elementor.

= Will it work with my theme? =

Yes, it works with any standard WordPress theme. The card takes its colours and spacing from the block settings rather than depending on the theme.

= Is it accessible? =

Contact actions are real links and buttons with screen-reader labels and visible focus states, and the QR image carries alternative text.

= How many cards can I create? =

As many as you like, in both the free and Pro versions.

= Where can I get support? =

Post your question on the [support forum](https://wordpress.org/support/plugin/business-card-block/), or email support@bplugins.com.

== Screenshots ==
1. The Business Cards dashboard, with help, demos and the blocks manager
2. Creating a saved card and copying its shortcode
3. Default layout with contact actions and a QR code
4. Theme 1
5. Theme 2
6. Theme 3
7. Theme 4, in Business Card Block Pro
8. Theme 5, in Business Card Block Pro
9. Theme 6, in Business Card Block Pro
10. Theme 7, in Business Card Block Pro
11. Theme 8, in Business Card Block Pro
12. Block settings — layout, QR code and contact methods
13. Block settings — identity, photo and logo
14. Block settings — colours, and typography from Business Card Block Pro
15. Block settings — entrance animations
16. The profession card blocks in Business Card Block Pro, a separate download
17. Placing a card anywhere with its shortcode

== External services ==

Business Card Block works on your own server: the QR code and the vCard file are made by the plugin itself, and the card's icon font ships with it. It can connect to the services below. Each one is contacted only after the action described for it, and none of them is contacted when the plugin is simply installed and active.

= Demo site (bblockswp.com) =
Shows example cards. **Business Cards → Help & Demos → Demos** lists them, and each one opens on bblockswp.com, run by bPlugins, in a new browser tab. The screen itself loads nothing from there.

* **When:** Only when you click a demo.
* **Data sent:** Your browser opens the page, so the site receives your IP address, your browser details and your site's address as the referrer. Nothing else from your site is sent.
* **Terms of service:** https://bplugins.com/terms-of-service/
* **Privacy policy:** https://bplugins.com/privacy-policy/

= Freemius checkout (checkout.freemius.com) =
Processes the purchase when you buy Business Card Block Pro. The buy buttons on the **Pricing** and **Feature Comparison** tabs open the checkout in a new browser tab. The plugin loads no Freemius script for this.

* **When:** Only when you click a buy button.
* **Data sent:** The plan, number of sites and billing cycle you chose, and what you type into the checkout, which goes directly to Freemius. Freemius also receives your IP address, your browser details and your site's address as the referrer.
* **Terms of service:** https://freemius.com/terms/
* **Privacy policy:** https://freemius.com/privacy/

= Google Fonts (fonts.googleapis.com and fonts.gstatic.com), Business Card Block Pro only =
This plugin never loads Google Fonts. The Typography settings, where a Google font can be chosen, come with Business Card Block Pro, a separate download, which loads the chosen font from Google.

* **When:** Only while Business Card Block Pro is active, when a page that shows a card with a Google font chosen in its Typography settings is opened, in the editor and on your site.
* **Data sent:** The browser of the person viewing the page requests the font from Google, which receives the font name, their IP address, their browser details and the site's address as the referrer.
* **Terms of service:** https://developers.google.com/fonts/terms
* **Privacy policy:** https://policies.google.com/privacy

== Source code ==

The JavaScript and CSS in `build/` are compiled. Their human-readable source is public, along with everything needed to build it:

* **This plugin, this version:** [github.com/bPlugins/business-card-block, tag 2.2.1](https://github.com/bPlugins/business-card-block/tree/2.2.1) - `src/blocks/card/` holds the source of the Business Card block, `src/admin/` the Help & Demos and Business Cards screens, and `src/utils/` the code they share.
* **Shared components that `src` imports:** [github.com/bPlugins/bpl-tools](https://github.com/bPlugins/bpl-tools), version [2.2.0](https://github.com/bPlugins/bpl-tools/tree/v2.2.0)

To build it yourself, with Node.js 18 or later:

1. Clone [business-card-block](https://github.com/bPlugins/business-card-block) and [bpl-tools](https://github.com/bPlugins/bpl-tools) into the same folder, so they sit side by side (for example both in `wp-content/plugins/`). Check each out at the version named above: `git -C business-card-block checkout 2.2.1` and `git -C bpl-tools checkout v<version>`.
2. In the `bpl-tools` folder run `npm install --legacy-peer-deps`. Its files resolve their own imports from its `node_modules`, and one of its dependencies still names React 17 as a peer.
3. In the `business-card-block` folder run `npm install`, then `npm run build`. `npm start` rebuilds as you edit.

The compiled files land in `build/`, the same files this plugin ships.

= Third-party libraries =

The plugin ships these, each under a licence compatible with the GPL:

- **Font Awesome Free 7.3.1** - the card's icon font (`public/css/font-awesome.min.css` is its unmodified `css/all.min.css`; `public/webfonts/`). Icons CC BY 4.0, fonts SIL OFL 1.1, code MIT. [fontawesome.com/license/free](https://fontawesome.com/license/free)
- **Font Awesome Free 6.5** - the Font Awesome set in the icon picker (`build/bpl-icons-fontawesome.js`), as SVG. Icons CC BY 4.0. [fontawesome.com/license/free](https://fontawesome.com/license/free)
- **Bootstrap Icons 1.11** - all 2,050 icons, as the Bootstrap set in the icon picker (`build/bpl-icons-bootstrap.js`). MIT. [icons.getbootstrap.com](https://icons.getbootstrap.com/)
- **Lucide** - a selection of 260 icons, as the Lucide set in the icon picker (`build/bpl-icons-lucid.js`). ISC. [lucide.dev/license](https://lucide.dev/license)

== Other plugins by bPlugins ==

[**Html5 Video Player**](https://bplugins.com/products/html5-video-player/) – Display videos as single and playlist in multiple skins.

[**PDF Poster**](https://bplugins.com/products/pdf-poster/) – Display/Embed PDF files with different styles.

[**Html5 Audio Player**](https://bplugins.com/products/html5-audio-player/) – Listen audios with awesome visuals.

[**StreamCast**](https://bplugins.com/products/streamcast-radio-player/) – Customizable radio player with different skins.

[**3D Viewer**](https://bplugins.com/products/3d-viewer/) – Embed 3D models and 3D products with interaction.

[**Advanced Post Block**](https://bplugins.com/products/advanced-post-block/) – Show posts and custom posts in different layouts.

[**bBlocks**](https://bblockswp.com) – A blocks collection and page building tool for Gutenberg.

== Changelog ==

= 2.2.1 - 10 December 2026 =
* Tweak - Updated Font Awesome Free to 7.3.1, the latest release, which ships WOFF2 font files only, React Router to 7.18.7 and Immer to 11.2.14.
* Tweak - The Help & Demos list marks the demos of designs that only Business Card Block Pro has with "(Pro)".
* Tweak - A bookmark to the Help & Demos screen's address in earlier versions opens the screen instead of a "not allowed" message.
* Tweak - Code added to the plugin's JavaScript hooks under their names before 2.2.0 (bcb.*) still runs.
* Fix - Card sizes and colours written as calc(), clamp(), fit-content, hsl() with degrees or color-mix() show again, and an animation timing of 0 behaves as it did in 2.1.9.
* Tweak - Deleting the plugin keeps the Blocks screen setting while Business Card Block Pro is installed, whatever its folder is called.
* Tweak - No longer ships empty English translation files or unused dashboard styles.
* Tweak - The readme has an Upgrade Notice and lists all eleven contact types.

= 2.2.0 - 8 December 2026 =
* Tweak - Nothing in this plugin checks for a licence or shows a locked setting. Themes 4 to 8, typography, borders and shadows, Theme 8's header styling, social icon styling, the download button's styling and the fourteen profession card blocks ship only in Business Card Block Pro, a separate download. Where the block settings have a Pro addition, they say so in one line.
* Tweak - A card saved with a Pro design shows in the Default design when Business Card Block Pro is not active.
* Tweak - The Help & Demos screen loads nothing from another site. Its logo now ships with the plugin, each demo opens on the demo site in a new tab, and the Pricing and Feature Comparison tabs come with their plan data instead of fetching it.
* Tweak - Messages about the Pro version now describe what it adds.
* Removed - The opt-in screen (Freemius Lite). The plugin no longer asks to share usage data after activation and sends none.
* New - Deleting the plugin removes its cached QR codes, the Blocks screen setting and what earlier versions' opt-in screen stored. Your business cards are kept.
* Tweak - The Font Awesome stylesheet is registered as business-card-block-font-awesome, so another plugin's copy of Font Awesome can no longer take its place.
* Tweak - Updated Font Awesome Free to 6.7.2, with its smaller WOFF2 font files.
* Tweak - The plugin's code names now share the business_card_block prefix: its constants, PHP namespace (BusinessCardBlock), hooks, AJAX action, script handles and browser globals. The shortcode is now [business_card_block]; [bcb] keeps working.
* Tweak - A card post can hold any block, and the editor no longer locks the post once a card is in it. The shortcode shows everything in the card post.
* Fix - A card that shows itself through a Shortcode block no longer repeats until the page fails.
* Tweak - Style values saved with a card - colours, sizes, alignment and animation timing - are checked before they reach the page's CSS.
* Removed - The Our Plugins screen.
* Tweak - Panels that only Business Card Block Pro fills no longer appear in the block settings; one line in the Card panel says what Pro adds there.
* Fix - The Start Now button on Help & Demos works when WordPress is installed in a subfolder.
* Fix - The Elementor widget lists every card, not only the first 100.
* Tweak - The Blocks screen setting stores only names of this plugin's blocks.
* Tweak - The Getting Started steps are built without raw HTML, so a translation can only add bold or code formatting.
* Tweak - The Help & Demos banner names the five card designs.
* Tweak - The Business Cards list, the Help & Demos screen and the shortcode's "Copied" message can now be translated.
* Tweak - The text of the shared bPlugins components on the block and the Help & Demos screen can now be translated.
* Tweak - A walkthrough video on the Help & Demos screen opens on YouTube in a new tab instead of playing inside the screen.
* Tweak - Icons and the QR code are checked before they are drawn, so only safe SVG markup reaches the page.
* Tweak - The card's script on your site's pages no longer loads the block editor, so a page with a card loads less and no longer asks WordPress for the current user on every view.
* Tweak - The readme lists every outside service the plugin can contact and the third-party libraries it ships, and links to the plugin's public source code with build steps.
* Tweak - The plugin header now states the WordPress and PHP versions it needs (6.5 and 7.4), so WordPress will not activate it on an older PHP.
* Fix - The plugin no longer fails to load on PHP 7.2 because of a trailing comma in the admin menu code.
* Fix - A copy of the plugin without its compiled files, such as GitHub's source download, now shows a notice saying how to get the built plugin instead of stopping with a critical error on its screens.
* Fix - Removed a debugging line that wrote the current admin screen to the error log on every admin page.
* Removed - The Black Friday banner, sale page and plugin-row link.

= 2.1.9 - 3 December 2026 =
* New - A Black Friday sale banner on the Dashboard, a sale page and a sale link in the plugin's row on the Plugins screen. Removed again in 2.2.0.

= 2.1.8 - 8 November 2026 =
* Fix - The plugin dashboard can now be translated. Every heading, tab, step and button on the Welcome, Getting Started and Blocks screens was hard-coded English and could not be translated into any language.
* Fix - Block names on the dashboard Blocks screen are now translatable, while still matching the registered block they switch on and off.
* Tweak - Demo titles, Pro feature descriptions and the pricing button now read from the translation files like the rest of the plugin.
* Tweak - Updated the Freemius SDK to 2.13.5.

= 2.1.7 - 13 October 2026 =
* New - Phone numbers can now be marked as Mobile, Work, Home or Fax, and the downloaded vCard labels them accordingly instead of exporting every number as a mobile.
* Fix - The plugin can now be translated. Every string in the editor and on the card was registered under a text domain the plugin does not declare, so no translation could ever load, in any language.
* Fix - Translations are now loaded for all JavaScript. WordPress has no automatic fallback for script translations, and the call that registers them was missing, so translated strings stayed English even where a translation existed.
* Fix - Translation files are now named for the plugin's text domain. The previous names could never be found by WordPress, however complete the translation was.
* Fix - Two settings labels in the card block were hard-coded in English and could not be translated at all.
* Tweak - Fixed the tooling that builds the translation template, which had been writing it under a name and text domain WordPress does not look for.
* Tweak - The fourteen industry card blocks had been left on an older version number than the plugin itself; all blocks now report the release they ship in.
* Tweak - Cut roughly 1 MB from every block's editor assets by no longer bundling a code editor the plugin does not use. The download is smaller and the block editor loads less on every page.
* Tweak - Updated the Freemius SDK to 2.13.4.

= 2.1.6 - 14 September 2026 =
* Fix - The company field in block settings was not being saved, defaulting to "Tech Crop" for all new cards. The default is removed and the field now respects user input.
* Fix - Contact rows, particularlyIMO and WeChat, were sometimes shown with an icon even when they had no value. The block now only renders a contact row when there is actual content.

= 2.1.5 - 10 September 2026 =
* Fix - Downloaded vCard files started with a byte-order mark, which made strict address books refuse to import them — iOS Contacts and Windows Contacts among them. The mark is gone and the character encoding is declared on the download itself.
* Fix - The QR code Size control had no effect on several card designs, where a built-in size overrode the chosen value. Per-design sizes now act as an upper limit, so the control works on every card.
* Fix - Contact rows used different markup in the editor preview than on the published page, so spacing and alignment drifted between the two. Both now render the same structure.
* Fix - Admin styles and scripts could be served from a stale browser cache after an update, because the asset version had stopped tracking the plugin version.
* Fix - The website exported to the vCard is now a complete URL. A value typed without "https://" was written to the file verbatim, which some address books stored as an unusable link.

= 2.1.4 - 30 August 2026 =
* New - Added QR code sharing (vCard, URL, custom link) generated on the server as SVG with zero client-side JavaScript overhead.
* New - Added "Reveal" QR display mode with hover/tap/keyboard triggers, customizable corner icon placement, and readable background fallbacks.
* New - Added "Interactive Flip" QR display mode with 3D card rotation, 9 placement presets, custom positioning, and accessibility respect for reduced motion.
* New - Added optional label, caption, and center mark (initials or logo) for QR codes, with automatic error correction adjustments.
* New - Added dedicated contact fields for WhatsApp, Telegram, Skype, IMO, and WeChat.
* New - Added clickable contact actions (`tel:`, `mailto:`, map links, direct messaging app launches, and copy-to-clipboard for IMO/WeChat).
* New - Added Schema.org JSON-LD structured data output (Person, Organization, LocalBusiness) with automatic detection and per-card toggles.
* New - Added "Minimal QR" card layout optimized for clean, QR-first visual presentation.
* Fix - Security: Restricted shortcode rendering to prevent unauthorized access to draft, private, password-protected, or non-card post types.
* Fix - Security: Enforced protocol allow-lists on social links to prevent cross-site scripting (XSS) via `javascript:` URIs.
* Fix - Security: A card's design is now checked on the server as well as in the editor.
* Fix - Resolved RFC 2426 compliance issues in vCard exports (line folding, character escaping, structured fields, UTF-8 encoding).
* Fix - Unified editor preview and frontend vCard generator to eliminate data mismatch issues.
* Fix - Fixed an issue in industry blocks where setting panel text/link inputs wiped existing field values on open.
* Tweak - Integrated QR sections directly into card design layouts, respecting local accent colors, corner radii, and responsive sidebars.
* Tweak - Enhanced downloaded `.vcf` files to include profile photo references and messaging handles.
* Tweak - Improved typography and layout wrapping for contact/QR text on narrow mobile viewports.
* Tweak - Added visible focus rings and dedicated screen-reader labels for all interactive contact actions.
* Tweak - Made the vCard download button label fully customizable.

= 2.1.3 - 5 July 2026 =
* Improvement: Added demo previews for 14 new industry-specific Business Card blocks
* Improvement: Added new screenshots to the readme to showcase the latest features and block designs.

= 2.1.2 - 29 June 2026 =
* New: Add Short Code Support For All Child Blocks
* Fix: Improved translations, code documentation and input validation.

= 2.1.1 - 24 June 2026 =
* Improvement: Global Bug Fix: Added strict max character constraints (50-255 characters) to all inputs across all 15 blocks to prevent layout-breaking text.
* Improvement: UI Fix: Adjusted the rendering fallback logic for empty social items and empty SVGs to fix object rendering bugs.
* Improvement: Layout Fix: Enabled safe flex wrapping and word breaks across core elements to preserve geometry under edge cases.
* Improvement: Stability Fix: Updated text fields, constraints, and inputs directly on native controls.

= 2.1.0 - 23 June 2026 =
* New: Added 14 new industry-specific Pro Business Card blocks (Restaurant, Medical, Real Estate, Veterinarian, Architect, Barber, Automotive, Tutor, SaaS Founder, Contractor, Salon, Fitness, Photographer, Legal).
* Improvement: Redesigned the Admin Dashboard with a modern Welcome page and a new Blocks manager to enable/disable specific cards.
* Improvement: Grouped all plugin blocks under a dedicated "Business Cards" category in the block inserter.

= 2.0.5 - 11 June 2026 =
* New: Added High-Performance Animation System with viewport-aware triggering, 5 animation types, and granular controls.
* New: Added Advanced Branding & Identity System with Overlap/Stack layouts, custom masking, hover effects, and Monochrome mode.
* Improvement: Improved Responsive Architecture 2.0 with intelligent stacking, identity auto-scaling, and contact word-breaking.
* Improvement: Enhanced Performance & Stability with compositor-thread optimization and CSS variable engine.
* Fix: Fixed Help & Demos dashboard rendering blank by loading its assets on every entry URL and including the required wp-api-fetch dependency.

= 2.0.4 - 2 June 2026 =
* Improvement: update vCard

= 2.0.3 - 23 February 2026 =
* Improvement: Update Admin Dashboard

= 2.0.2 - 10 February 2026 =
* Fix: fix header margin issue

= 2.0.1 - 30 December 2025 =
* Fix: Bug fix: corrected broken links.

= 2.0.0 - 17 December 2025 =
* New: Added six new themes for improved design and customization.

= 1.0.6 - 14 December 2025 =
* Improvement: Improve security

= 1.0.5 - 12 February 2025 =
* Improvement: Reduce assets load

= 1.0.4 - 10 April 2023 =
* New: Add translate feature

= 1.0.3 - 17 July 2022 =
* Fix: Fix Width

= 1.0.2 - 10 May 2022 =
* Fix: Fix HTML Render

= 1.0.1 - 17 April 2022 =
* Fix: Fix CSS issue

= 1.0.0 - 12 April 2022 =
* Improvement: Initial Release.

== Upgrade Notice ==

= 2.2.1 =
Removes the opt-in screen and the Black Friday banner, and checks a card's saved style values before they reach the page. The shortcode is now [business_card_block]; [bcb] keeps working, and saved cards are unchanged.
