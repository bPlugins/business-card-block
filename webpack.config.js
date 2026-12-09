const path = require("path");
const webpack = require("webpack");
const TerserPlugin = require("terser-webpack-plugin");
const defaultConfig = require("@wordpress/scripts/config/webpack.config");
const ESLintPlugin = require("eslint-webpack-plugin");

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

  plugins: [...plugins, ...slimBarrels, new ESLintPlugin()],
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
