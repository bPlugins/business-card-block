/**
 * The three deprecated bpl-tools controls this plugin still uses.
 *
 * Same reasoning as the main barrel in ./Components.js: importing each module
 * directly keeps the unused ones out of the dependency graph. The Deprecated
 * barrel is far smaller than the main one, so this is consistency rather than
 * a saving on its own.
 */

export { default as BorderControl } from "../../../../bpl-tools/Components/Deprecated/BorderControl/BorderControl";
export { default as ShadowControl } from "../../../../bpl-tools/Components/Deprecated/ShadowControl/ShadowControl";
export { default as SpaceControl } from "../../../../bpl-tools/Components/Deprecated/SpaceControl/SpaceControl";
