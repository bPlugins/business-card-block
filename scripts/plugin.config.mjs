/**
 * What scripts/i18n.mjs and scripts/bundle.mjs need to know about this plugin.
 *
 * Those two scripts are the same in every bPlugins block with a Pro version;
 * this file is the only part that differs. Its Pro-only regions are removed
 * from the WordPress.org tree by scripts/build-free.mjs.
 */

export default {
  // WordPress.org slug: the text domain, the folder inside the zips, and the
  // name of the generated WordPress.org tree.
  slug: "business-card-block",
  mainFile: "index.php",


  i18n: {
    // Scanned: build/ (the scripts as WordPress registers them) and the PHP.
    exclude: ["src", "tests", "vendor", "node_modules", "scripts"],
    // Built scripts WP-CLI's parser cannot read, and where their strings are.
    unparseable: [
      {
        built: "build/admin-dashboard.js",
        sources: ["src/admin/Components", "src/admin/utils", "src/admin/dashboard.js"],
      },
    ],
  },

  zip: {
    skipDirs: ["bcb-pipeline"],
    skipFiles: ["gulpfile.mjs", ".claude-config.yml"],
    // Must be present, or the zip is not worth shipping.
    required: [
      "includes/plugin.php",
      "build/blocks/card/index.js",
      "build/blocks/card/view.js",
      // The dashboard logo, shipped so the screen loads nothing remotely.
      "public/images/icon-128x128.png",
    ],
    // Removes the plugin's settings and caches when it is deleted. The Pro
    // build does not need one: Freemius runs uninstall itself.
    requiredFree: ["uninstall.php"],
    requiredPro: [
    ],
    // Must never be in the WordPress.org zip.
    forbiddenFree: [
    ],
    // Must never be in the text of any file in the WordPress.org zip.
    forbiddenFreeContent: [
    ],
  },
};
