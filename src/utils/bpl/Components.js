/**
 * The fourteen bpl-tools components this plugin actually uses.
 *
 * bpl-tools/Components/index.js re-exports thirty-odd components, and one of
 * them — CustomCodeEditor — pulls in the Ace editor through bare side-effect
 * imports:
 *
 *     import 'ace-builds/src-noconflict/mode-css';
 *
 * An import kept only for its side effects cannot be tree-shaken unless the
 * package declares "sideEffects": false, and bpl-tools declares nothing. So
 * Ace landed in every block's editor bundle — twelve language modes, two
 * themes, the CSS and HTML workers and a 20 KB snippet database — even though
 * this plugin never renders a code editor. Fifteen blocks, ~4.3 MB each.
 *
 * Importing each component from its own module skips the barrel, so the
 * modules we never use are never reached. webpack.config.js redirects the
 * barrel specifier here, which means the thirty-six existing call sites keep
 * importing "bpl-tools/Components" and still get the slim graph.
 *
 * Adding a component: add it here too, or the build fails on a missing export.
 */

// The barrel's own stylesheet, which the components rely on. It is the one
// side effect worth keeping.
import "../../../../bpl-tools/Components/style.scss";

export { default as Background } from "../../../../bpl-tools/Components/Background/Background";
export { default as Badge } from "../../../../bpl-tools/Components/Badge";
export { default as BButtonGroup } from "../../../../bpl-tools/Components/BButtonGroup/BButtonGroup";
export { default as BoxControl } from "../../../../bpl-tools/Components/BoxControl/BoxControl";
export { default as BtnGroup } from "../../../../bpl-tools/Components/BtnGroup/BtnGroup";
export { ColorControl } from "../../../../bpl-tools/Components/ColorControl/ColorControl";
export { default as ColorsControl } from "../../../../bpl-tools/Components/ColorsControl/ColorsControl";
export { default as HelpPanel } from "../../../../bpl-tools/Components/HelpPanel/HelpPanel";
export { default as IconLibrary } from "../../../../bpl-tools/Components/IconLibrary/IconLibrary";
export { default as ItemsPanel } from "../../../../bpl-tools/Components/ItemsPanel/ItemsPanel";
export { default as Label } from "../../../../bpl-tools/Components/Label/Label";
export { default as Notice } from "../../../../bpl-tools/Components/Notice";
export { default as SeparatorControl } from "../../../../bpl-tools/Components/SeparatorControl/SeparatorControl";
export { default as Typography } from "../../../../bpl-tools/Components/Typography/Typography";
