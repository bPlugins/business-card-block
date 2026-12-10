const path = require("path");
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");
const BundleSourcesPlugin = require("./scripts/webpack/bundle-sources.cjs");

/**
 * Redirect the bpl-tools barrels at the slim re-exports in src/utils/bpl.
 *
 * The barrel re-exports CustomCodeEditor, which pulls Ace in through bare
 * side-effect imports that tree-shaking cannot remove (bpl-tools declares no
 * "sideEffects" field). That put the whole Ace editor into all fifteen editor
 * bundles for a plugin that never shows a code editor.
 *
 * Doing it here rather than rewriting thirty-six import statements keeps the
 * call sites idiomatic and means a new file importing the barrel is covered
 * automatically. The regexes are anchored so the slim barrels' own imports of
 * individual components do not match and loop.
 */
const slimBarrels = [
  new webpack.NormalModuleReplacementPlugin(
    /[\\/]bpl-tools[\\/]Components$/,
    path.resolve(__dirname, "src/utils/bpl/Components.js")
  ),
  new webpack.NormalModuleReplacementPlugin(
    /[\\/]bpl-tools[\\/]Components[\\/]Deprecated$/,
    path.resolve(__dirname, "src/utils/bpl/Deprecated.js")
  ),
];

/**
 * The Blocks screen's rows come from this plugin's own Block component, which
 * leaves out the Pro badge and locked switch bpl-tools' copy draws for blocks
 * marked isPremium (this plugin lists none). bpl-tools is not changed; its
 * Blocks list and Blocks card simply get this file instead of theirs.
 */
const ownBlockRow = new webpack.NormalModuleReplacementPlugin(
  /[\\/]bpl-tools[\\/]Admin[\\/]Blocks[\\/]Block\.js$/,
  path.resolve(__dirname, "src/admin/Components/Block.js")
);

/**
 * Translations: babel.config.js gives bpl-tools' strings this plugin's text
 * domain and extracts every string into languages/business-card-block-js.pot;
 * this records which source files each built script holds, so scripts/i18n.mjs
 * can file those strings under the right scripts.
 */
const bundleSources = new BundleSourcesPlugin({
  root: __dirname,
  file: path.resolve(__dirname, "languages/business-card-block-js-bundles.json"),
});

const plugins = defaultConfig.plugins.filter((p) => {
  if (
    Object.values(p).length === 2 &&
    Object.values(p)?.[1]["filename"] &&
    Object.values(p)?.[1]["filename"] === "[name]-rtl.css"
  ) {
    return false;
  }
  return true;
});

module.exports = {
  ...defaultConfig,
  entry: {
    ...defaultConfig.entry(),
    "admin-post": "./src/admin/post.js",
    "admin-dashboard": "./src/admin/dashboard.js",
    "admin-block-chooser": "./src/admin/blockChooser/index.js",
  },

  // The WordPress.org build is a copy of this one, so it takes the
  // WordPress.org name; otherwise "business-card-block-pro" (the package name)
  // ends up in its chunk loader, unlike a build of the public repository.
  output: {
    ...defaultConfig.output,
    uniqueName: "business-card-block",
  },

  resolve: {
    ...defaultConfig.resolve,
    alias: {
      ...((defaultConfig.resolve && defaultConfig.resolve.alias) || {}),
      // For src/admin/Components/Block.js (see ownBlockRow above).
      "bpl-tools": path.resolve(__dirname, "../bpl-tools"),
    },
  },

  module: {
    ...defaultConfig.module,
    rules: [
      // Drops the .blockProBadge rule from bpl-tools' Blocks stylesheet: the
      // rows above draw no Pro badge (scripts/webpack/no-pro-badge-css.cjs).
      {
        test: /[\\/]bpl-tools[\\/]Admin[\\/]Blocks[\\/]style\.scss$/,
        enforce: "pre",
        use: [path.resolve(__dirname, "scripts/webpack/no-pro-badge-css.cjs")],
      },
      // Rewords two "unlock" fallbacks in bpl-tools' FeatureCompare screen
      // (scripts/webpack/feature-compare-text.cjs).
      {
        test: /[\\/]bpl-tools[\\/]Admin[\\/]FeatureCompare[\\/]Base\.js$/,
        enforce: "pre",
        use: [path.resolve(__dirname, "scripts/webpack/feature-compare-text.cjs")],
      },
      ...defaultConfig.module.rules,
    ],
  },

  plugins: [...plugins, ...slimBarrels, ownBlockRow, bundleSources, new ESLintPlugin()],
  optimization: {
    // Terser strips every comment by default, which silently drops the
    // "translators:" notes that tell a translator what %s stands for. The POT
    // is generated from the built files, so a comment that does not survive
    // minification never reaches the people doing the translating.
    minimizer: [
      new TerserPlugin({
        extractComments: false,
        terserOptions: {
          format: { comments: /translators:/i },
        },
      }),
    ],
  },
};
