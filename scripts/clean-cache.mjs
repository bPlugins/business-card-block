/**
 * `npm run clean:cache`: removes the babel cache and what the last build
 * recorded for scripts/i18n.mjs, so the next build is cold and
 * babel-plugin-makepot sees every file (bpl-tools/i18n/readme.md).
 *
 * Node rather than `rm -rf`, so it runs in any shell, cmd and PowerShell
 * included. The same file is in every bPlugins block with a Pro version.
 */
import { rmSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

import config from "./plugin.config.mjs";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const DOMAIN = config.textDomain || config.slug;

for (const path of ["node_modules/.cache/babel-loader", `languages/${DOMAIN}-js.pot`, `languages/${DOMAIN}-js-bundles.json`]) {
  rmSync(join(ROOT, path), { recursive: true, force: true });
}

console.log("clean:cache: babel cache and the last build's i18n records removed");
