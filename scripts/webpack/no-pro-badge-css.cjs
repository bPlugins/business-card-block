/**
 * Webpack loader for bpl-tools' Admin/Blocks/style.scss: removes the
 * .blockProBadge rule.
 *
 * The Blocks screen draws its rows with this plugin's own Block component
 * (src/admin/Components/Block.js), which has no Pro badge, so the rule styles
 * nothing. bPlugins plugins are not allowed to change bpl-tools, so it is
 * removed on the way into the build instead.
 */
module.exports = function noProBadgeCss(source) {
  const out = source.replace(/\n[ \t]*\.blockProBadge\s*\{[^{}]*\}[ \t]*\r?\n/, "\n");

  if (out === source) {
    this.emitWarning(new Error("bpl-tools Admin/Blocks/style.scss: no .blockProBadge rule found to remove"));
  }

  return out;
};
