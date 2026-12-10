/* eslint-disable no-console -- a build script reports what it did. */
/**
 * Builds the translation template, languages/<domain>.pot, and compiles any
 * translations the plugin ships (<domain>-<locale>.po) into the .mo and the
 * JSON files its scripts read. There is no en_US copy: English is the source
 * language, so it would be an empty translation (WordPress.org review: such
 * files should not ship).
 *
 *   node scripts/i18n.mjs           this plugin
 *   node scripts/i18n.mjs --free    the generated WordPress.org tree
 *                                   (plugin.config.mjs: freeDir)
 *   node scripts/i18n.mjs --root <dir>
 *
 * The same script, unchanged, is in every bPlugins block with a Pro version;
 * what differs between plugins is in ./plugin.config.mjs.
 *
 * Why the POT is made from build/ and not from src/: `wp i18n make-json`
 * names each JSON file after md5(<the script path in the reference>), and
 * WordPress looks a script's translations up by the path it registers, which
 * is under build/. A POT pointing at src/ produces JSON files no install ever
 * loads.
 *
 * But WP-CLI's JavaScript parser cannot read every bundle - a minified
 * dependency can use syntax it rejects - and when it fails it skips the file
 * and still exits 0. So the JavaScript strings come from the build itself:
 * babel-plugin-makepot (babel.config.js) writes languages/<domain>-js.pot from
 * the sources it transpiles, bpl-tools' included, and
 * scripts/webpack/bundle-sources.cjs records which sources each built script
 * holds (languages/<domain>-js-bundles.json). Each string is then filed under
 * every built script of this tree that contains it; strings of scripts the
 * tree does not ship (Pro's, in the WordPress.org tree) are left out. Build
 * cold first (npm run clean:cache), or makepot sees only what babel re-ran.
 *
 * Without those two files (an older build), any built script that holds this
 * plugin's text domain yet has no string in the POT is reported, and if the
 * config names its sources, its strings are taken from them and pointed at the
 * built file.
 *
 * WP-CLI: `wp` on PATH, or WP_CLI=<path to wp-cli.phar> (and WP_CLI_PHP=<php>).
 * Xdebug is switched off for the run: its call-depth limit kills make-pot on
 * minified code.
 */

import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync, existsSync, mkdtempSync, rmSync, readdirSync, mkdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, dirname, resolve, relative, sep } from "node:path";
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

const DOMAIN = config.textDomain || config.slug;
const LANG = join(ROOT, "languages");
const POT = join(LANG, `${DOMAIN}.pot`);

if (!existsSync(join(ROOT, config.mainFile))) {
  throw new Error(`${ROOT} has no ${config.mainFile} - not a ${config.slug} tree`);
}

/** Run WP-CLI in ROOT. */
const wp = (argv) => {
  const phar = process.env.WP_CLI;
  const php = process.env.WP_CLI_PHP || "php";
  const [cmd, all] = phar
    ? [php, ["-d", "memory_limit=4G", "-d", "xdebug.mode=off", phar, ...argv]]
    : ["wp", argv];

  return execFileSync(cmd, all, { cwd: ROOT, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], shell: !phar && "win32" === process.platform });
};

/** A POT split into its header and its entries, keyed by msgctxt + msgid. */
const parsePot = (text) => {
  const blocks = text.replace(/\r\n/g, "\n").split("\n\n");
  const header = blocks.shift();
  const entries = new Map();

  for (const block of blocks) {
    if (!block.trim()) continue;
    const id = (block.match(/^msgid\s+("(?:[^"\\]|\\.)*")/m) || [])[1];
    const ctx = (block.match(/^msgctxt\s+("(?:[^"\\]|\\.)*")/m) || [])[1] || "";
    if (undefined === id) continue;
    entries.set(ctx + "\u0000" + id, block.trimEnd());
  }

  return { header, entries };
};

/** Replace every "#: path:line" reference of an entry with the given target(s). */
const retarget = (block, targets) =>
  block
    .split("\n")
    .filter((l) => !l.startsWith("#: "))
    .join("\n")
    .replace(/^(msgctxt|msgid)\s/m, [].concat(targets).map((t) => `#: ${t}:1`).join("\n") + "\n$1 ");

const builtScripts = (dir = join(ROOT, "build"), acc = []) => {
  if (!existsSync(dir)) return acc;
  for (const name of readdirSync(dir, { withFileTypes: true })) {
    const abs = join(dir, name.name);
    if (name.isDirectory()) builtScripts(abs, acc);
    else if (name.name.endsWith(".js")) acc.push(relative(ROOT, abs).split(sep).join("/"));
  }
  return acc;
};

mkdirSync(LANG, { recursive: true });

console.log(`i18n: ${ROOT}`);
wp(["i18n", "make-pot", ".", `languages/${DOMAIN}.pot`, `--domain=${DOMAIN}`, `--exclude=${(config.i18n?.exclude || []).join(",")}`]);

const main = parsePot(readFileSync(POT, "utf8"));
const referenced = new Set();
for (const block of main.entries.values()) {
  for (const [, file] of block.matchAll(/^#: (\S+?):\d+/gm)) referenced.add(file);
}

// The build's own record of the JavaScript strings, when it made one: from
// this tree, or - for the WordPress.org tree, whose build/ is copied from this
// one - from the source it was made from.
const fromBuild = (name) => [join(ROOT, "languages", name), join(HERE, "languages", name)].find((f) => existsSync(f));
const jsPot = fromBuild(`${DOMAIN}-js.pot`);
const bundlesJson = fromBuild(`${DOMAIN}-js-bundles.json`);
let recovered = 0;

if (jsPot && bundlesJson) {
  const shipped = new Set(builtScripts());
  const scriptsOf = new Map();

  for (const [built, sources] of Object.entries(JSON.parse(readFileSync(bundlesJson, "utf8")))) {
    if (!shipped.has(built)) continue;
    for (const source of sources) scriptsOf.set(source, [...(scriptsOf.get(source) || []), built]);
  }

  for (const [key, block] of parsePot(readFileSync(jsPot, "utf8")).entries) {
    const sources = [...block.matchAll(/^#: (.+)$/gm)]
      .flatMap(([, line]) => line.trim().split(/\s+/))
      .map((ref) => ref.replace(/\\/g, "/").replace(/:\d+$/, ""));
    const scripts = [...new Set(sources.flatMap((s) => scriptsOf.get(s) || []))];

    if (!scripts.length) continue;

    const existing = main.entries.get(key);
    const have = new Set([...(existing || "").matchAll(/^#: (\S+?):\d+/gm)].map((m) => m[1]));
    const add = scripts.filter((s) => !have.has(s));

    if (existing) {
      if (add.length) main.entries.set(key, existing.replace(/^(msgctxt|msgid)\s/m, add.map((s) => `#: ${s}:1`).join("\n") + "\n$1 "));
    } else {
      main.entries.set(key, retarget(block, scripts));
      recovered++;
    }
  }

  console.log(`i18n: JavaScript strings filed by script from ${relative(ROOT, jsPot).split(sep).join("/")}`);
}

// Without the build's record: built scripts that use the text domain but gave
// the scan nothing.
const domainRe = new RegExp(`["']${DOMAIN.replace(/[-]/g, "\\-")}["']`);
const unread = jsPot && bundlesJson ? [] : builtScripts().filter((rel) => !referenced.has(rel) && domainRe.test(readFileSync(join(ROOT, rel), "utf8")));
const sourcesOf = Object.fromEntries((config.i18n?.unparseable || []).map(({ built, sources }) => [built, sources]));

for (const built of unread) {
  const sources = (sourcesOf[built] || []).filter((s) => existsSync(join(ROOT, s)));

  if (!sources.length) {
    console.warn(`i18n: ! ${built} uses "${DOMAIN}" but WP-CLI read no strings from it, and plugin.config.mjs names no sources for it`);
    continue;
  }

  const tmp = mkdtempSync(join(tmpdir(), "i18n-"));

  try {
    const out = join(tmp, "src.pot");
    wp(["i18n", "make-pot", ".", out, `--domain=${DOMAIN}`, `--include=${sources.join(",")}`, "--skip-audit"]);

    for (const [key, block] of parsePot(readFileSync(out, "utf8")).entries) {
      // The plugin header strings come from the main file, not these sources.
      if (/^#: [^\n]*\.php:/m.test(block) && !/^#: src\//m.test(block)) continue;
      if (main.entries.has(key)) continue;
      main.entries.set(key, retarget(block, built));
      recovered++;
    }
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  console.log(`i18n: ${built} - strings taken from ${sources.join(", ")}`);
}

writeFileSync(POT, [main.header, ...main.entries.values()].join("\n\n") + "\n");

// Earlier builds wrote an en_US copy of the template; it holds no translation.
for (const name of readdirSync(LANG)) {
  if (name.startsWith(`${DOMAIN}-en_US`) && /\.(po|mo|json|l10n\.php)$/.test(name)) rmSync(join(LANG, name));
}

// JSON files are named after script paths, so a renamed or removed script
// leaves one behind that nothing loads. Start from none - but keep the build's
// record of which sources each script holds, which is not a translation and
// which the WordPress.org tree's run still needs.
for (const name of readdirSync(LANG)) {
  if (name.startsWith(`${DOMAIN}-`) && name.endsWith(".json") && name !== `${DOMAIN}-js-bundles.json`) rmSync(join(LANG, name));
}

wp(["i18n", "make-json", "languages/", "--no-purge"]);
wp(["i18n", "make-mo", "languages/"]);

const jsons = readdirSync(LANG).filter((n) => n.endsWith(".json") && n !== `${DOMAIN}-js-bundles.json`).length;
console.log(`i18n: ${main.entries.size} strings${recovered ? ` (${recovered} from source)` : ""} -> languages/${DOMAIN}.pot; ${jsons} JSON files from shipped translations`);
