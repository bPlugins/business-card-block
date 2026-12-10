/**
 * Webpack loader for bpl-tools' Admin/FeatureCompare/Base.js: rewords two
 * fallback strings.
 *
 * The comparison screen passes its own hero and banner text, so these
 * fallbacks never show, but they are still compiled into the bundle and
 * extracted into the translation template. They speak of features that
 * "unlock", which a WordPress.org plugin should not say (guideline 5: nothing
 * in the free plugin is locked). bPlugins plugins are not allowed to change
 * bpl-tools, so the text is changed on the way into the build instead.
 *
 * The same file is in every bPlugins block with a Pro version.
 */
const REPLACE = [
  ["__('Ready to unlock everything?')", "__('Everything the Pro version adds')"],
  ["__('See exactly what unlocks when you upgrade.')", "__('See exactly what the Pro version adds.')"],
];

module.exports = function featureCompareText(source) {
  let out = source;

  REPLACE.forEach(([from, to]) => {
    if (!out.includes(from)) {
      this.emitWarning(new Error(`bpl-tools Admin/FeatureCompare/Base.js: "${from}" not found to reword`));
      return;
    }

    out = out.split(from).join(to);
  });

  return out;
};
