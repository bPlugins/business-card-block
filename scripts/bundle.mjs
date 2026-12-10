/* eslint-disable no-console -- a build script reports what it did. */
/**
 * Builds the distributable zip.
 *
 *   node scripts/bundle.mjs           this plugin    -> <folder>.zip here
 *   node scripts/bundle.mjs --free    the generated WordPress.org tree
 *                                     (plugin.config.mjs: freeDir)
 *   node scripts/bundle.mjs --root <dir>
 *
 * The zip is named after the folder it is made from, so the Pro source gives
 * <slug>-pro.zip and the WordPress.org tree <slug>.zip. Inside, everything
 * sits under a folder named for the slug, which is what WordPress and the
 * Freemius deployment expect.
 *
 * `wp-scripts plugin-zip` is not used because its file list is a fixed glob
 * with no vendor/, so its zip ships with no Freemius SDK at all. This walks the
 * plugin instead and drops only what should not ship, so anything added later
 * is included by default rather than silently missed.
 *
 * Neither zip carries the source (src/, package.json, webpack.config.js): the
 * plugin ships its compiled build/. The WordPress.org build's source is the
 * public repository its readme names (guideline 4).
 *
 * The same script, unchanged, is in every bPlugins block with a Pro version;
 * what differs between plugins is in ./plugin.config.mjs.
 */

import AdmZip from "adm-zip";
import { readdirSync, statSync, readFileSync, writeFileSync, existsSync, rmSync } from "node:fs";
import { basename, dirname, join, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import config from "./plugin.config.mjs";

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const args = process.argv.slice(2);
const rootArg = args.indexOf("--root");
const ROOT =
  -1 !== rootArg && args[rootArg + 1]
    ? resolve(args[rootArg + 1])
    : args.includes("--free")
      ? resolve(HERE, config.freeDir || ".")
      : HERE;

if (args.includes("--free") && !config.freeDir) {
  throw new Error("--free: plugin.config.mjs names no freeDir (this is already the WordPress.org tree)");
}

const { slug, mainFile, zip: rules } = config;
const OUT = join(ROOT, `${basename(ROOT)}.zip`);

/** The WordPress.org tree: no premium SDK. */
const FREE = !existsSync(join(ROOT, "vendor/freemius"));

/** Top-level directories never shipped; any top-level dot-directory goes too. */
const SKIP_DIRS = new Set(["node_modules", "src", "scripts", "tests", "docs", ...(rules.skipDirs || [])]);

/** Root-level files never shipped. */
const SKIP_FILES = new Set([
  "package.json", "package-lock.json", "webpack.config.js", "babel.config.js",
  ".gitignore", ".distignore", ".eslintrc.js", ".editorconfig", ".generated-free-build",
  "readme.md", "todo.txt", "commitmessage.md",
  // Licence key material.
  "license.txt", "licence.txt", ".env",
  ...(rules.skipFiles || []),
]);

/**
 * Dropped wherever they sit. <domain>-js.pot and <domain>-js-bundles.json are
 * what the build records for scripts/i18n.mjs, not translations.
 */
const SKIP_ANY = [/\.map$/, /\.DS_Store$/, /^Thumbs\.db$/, /\.zip$/, /-js\.pot$/, /-js-bundles\.json$/];

const collect = (dir, acc = []) => {
  for (const name of readdirSync(dir)) {
    const abs = join(dir, name);
    const rel = relative(ROOT, abs).split(sep).join("/");
    const [head] = rel.split("/");

    if (SKIP_DIRS.has(head) || head.startsWith(".")) continue;
    if (SKIP_ANY.some((re) => re.test(name))) continue;

    if (statSync(abs).isDirectory()) {
      collect(abs, acc);
      continue;
    }

    if (!rel.includes("/") && SKIP_FILES.has(name)) continue;

    acc.push(rel);
  }

  return acc;
};

const files = collect(ROOT).sort();

const required = [mainFile, "readme.txt", ...(rules.required || []), ...((FREE ? rules.requiredFree : rules.requiredPro) || [])];
const missing = required.filter((f) => !files.includes(f));

if (missing.length) {
  console.error("\nRefusing to build the zip - these are missing:");
  missing.forEach((f) => console.error("  " + f));
  process.exit(1);
}

if (FREE) {
  const leaked = files.filter((f) => (rules.forbiddenFree || []).some((re) => re.test(f)));

  if (leaked.length) {
    console.error("\nRefusing to build the WordPress.org zip - Pro files are present:");
    leaked.forEach((f) => console.error("  " + f));
    process.exit(1);
  }

  // No file in the WordPress.org zip - build/ and vendor/ included - may carry
  // Freemius's WordPress.org gatekeeper key, which marks premium code, or any
  // text plugin.config.mjs forbids. The key's name is put together here so that
  // this script, which the public free repository also carries, does not
  // contain it.
  const banned = [
    [new RegExp(["wp", "org", "gatekeeper"].join("_")), "the Freemius gatekeeper key"],
    ...(rules.forbiddenFreeContent || []),
  ];
  const found = [];

  files.forEach((f) => {
    const text = readFileSync(join(ROOT, f)).toString("latin1");

    banned.forEach(([re, what]) => re.test(text) && found.push(`${f}: ${what}`));
  });

  if (found.length) {
    console.error("\nRefusing to build the WordPress.org zip - these files carry what it must not:");
    found.forEach((f) => console.error("  " + f));
    process.exit(1);
  }
}

// The version the zip claims, read back from the plugin header.
const header = readFileSync(join(ROOT, mainFile), "utf8");
const version = (header.match(/^\s*\*\s*Version:\s*(.+)$/m) || [])[1]?.trim() ?? "unknown";
const stable = (readFileSync(join(ROOT, "readme.txt"), "utf8").match(/^Stable tag:\s*(.+)$/m) || [])[1]?.trim();

if (stable && stable !== version) {
  console.warn(`\n  ! Version mismatch: plugin header ${version}, readme Stable tag ${stable}`);
}

if (existsSync(OUT)) rmSync(OUT);

const zip = new AdmZip();
files.forEach((rel) => zip.addLocalFile(join(ROOT, rel), `${slug}/${rel.split("/").slice(0, -1).join("/")}`));
writeFileSync(OUT, zip.toBuffer());

const byTop = {};
files.forEach((f) => {
  const k = f.includes("/") ? f.split("/")[0] + "/" : "(root)";
  byTop[k] = (byTop[k] || 0) + 1;
});

console.log(`\n  ${basename(OUT)} (${FREE ? "WordPress.org" : "Pro"})  v${version}  ${files.length} files  ${Math.round(statSync(OUT).size / 1024)} KB  -> ${OUT}\n`);
Object.entries(byTop).sort().forEach(([k, n]) => console.log(`    ${String(n).padStart(4)}  ${k}`));
console.log("");
