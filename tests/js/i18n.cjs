// Translation wiring is invisible when it breaks: strings still render, just
// never translated. Four separate faults shipped together once — the JS used
// a domain the plugin never declared, wp_set_script_translations was never
// called, the .mo files carried the wrong filename prefix, and some calls had
// no domain at all. Each one alone is enough to make the plugin English-only,
// so each one gets an assertion here.
const fs = require("fs");
const path = require("path");

const plugin = path.join(__dirname, "..", "..");
const DOMAIN = "business-card-block";

let pass = 0, fail = 0;
const ok = (c, l, x = "") => {
  c ? (pass++, console.log("  PASS  " + l))
    : (fail++, console.log("  FAIL  " + l + (x ? "  --> " + x : "")));
};

/** Every .js file under a directory, recursively. */
const jsFiles = (dir) => {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(".js")) out.push(f);
    }
  };
  walk(dir);
  return out;
};

const rel = (f) => path.relative(plugin, f).replace(/\\/g, "/");

console.log("=== JAVASCRIPT TEXT DOMAIN ===");

const files = jsFiles(path.join(plugin, "src"));
const wrongDomain = [];
const noDomain = [];

// __( "text" ) with no domain, and __( "text", "something-else" ).
const callRe = new RegExp('__\\(\\s*("(?:[^"\\\\]|\\\\.)*")\\s*(,\\s*"([^"]*)"\\s*)?\\)', "g");

for (const f of files) {
  const src = fs.readFileSync(f, "utf8");
  let m;
  while ((m = callRe.exec(src))) {
    const line = src.slice(0, m.index).split("\n").length;
    if (!m[2]) noDomain.push(rel(f) + ":" + line);
    else if (m[3] !== DOMAIN) wrongDomain.push(rel(f) + ":" + line + " -> " + m[3]);
  }
}

ok(files.length > 0, "found JavaScript sources to scan (" + files.length + " files)");
ok(wrongDomain.length === 0, "every JS string uses the declared text domain", wrongDomain.slice(0, 5).join("; "));
ok(noDomain.length === 0, "no JS string omits its text domain", noDomain.slice(0, 5).join("; "));

console.log("\n=== PHP TEXT DOMAIN ===");

const phpFiles = (dir) => {
  const out = [];
  const walk = (d) => {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const f = path.join(d, e.name);
      if (e.isDirectory()) walk(f);
      else if (e.name.endsWith(".php")) out.push(f);
    }
  };
  walk(dir);
  return out;
};

const phpWrong = [];
const phpRe = new RegExp("\\b_[_nx]{1,2}\\(\\s*'(?:[^'\\\\]|\\\\.)*'\\s*(?:,\\s*'(?:[^'\\\\]|\\\\.)*'\\s*)*?,\\s*'([a-z0-9-]+)'\\s*\\)", "g");

for (const f of phpFiles(path.join(plugin, "includes"))) {
  const src = fs.readFileSync(f, "utf8");
  let m;
  while ((m = phpRe.exec(src))) {
    if (m[1] !== DOMAIN) {
      phpWrong.push(rel(f) + ":" + src.slice(0, m.index).split("\n").length + " -> " + m[1]);
    }
  }
}

ok(phpWrong.length === 0, "every PHP string uses the declared text domain", phpWrong.slice(0, 5).join("; "));

console.log("\n=== THE DOMAIN MATCHES THE PLUGIN HEADER ===");

const header = fs.readFileSync(path.join(plugin, "index.php"), "utf8");
const declared = (header.match(/^\s*\*\s*Text Domain:\s*(\S+)/m) || [])[1];
ok(declared === DOMAIN, "index.php declares Text Domain: " + DOMAIN, "found: " + declared);

console.log("\n=== SCRIPT TRANSLATIONS ARE ACTUALLY REGISTERED ===");

const init = fs.readFileSync(path.join(plugin, "includes/rootPlugin/Init.php"), "utf8");
const enqueue = fs.readFileSync(path.join(plugin, "includes/rootPlugin/Enqueue.php"), "utf8");

ok(/wp_set_script_translations\(/.test(init), "Init.php registers block script translations");
ok(
  /set_script_translations\(\s*register_block_type\(/.test(init),
  "every registered block is passed through the translation helper"
);
// In a namespaced file an unqualified WP_Block_Type resolves to BusinessCardBlock\WP_Block_Type
// and the guard silently never matches, so the leading backslash is load-bearing.
ok(
  /instanceof\s+\\WP_Block_Type/.test(init),
  "the block-type check is fully qualified (namespace-safe)"
);

for (const handle of ["business-card-block-admin-post", "business-card-block-admin-script", "business-card-block-chooser"]) {
  ok(
    new RegExp("wp_set_script_translations\\(\\s*'" + handle + "'").test(enqueue),
    "admin script '" + handle + "' loads translations"
  );
}

console.log("\n=== BLOCK METADATA DECLARES THE DOMAIN ===");

// WordPress reads block.json's "textdomain" and registers script translations
// from it automatically, so a stale value here silently overrides everything
// else — and it is easy to miss, being metadata rather than code.
const blockDirs = fs
  .readdirSync(path.join(plugin, "src/blocks"), { withFileTypes: true })
  .filter((e) => e.isDirectory())
  .map((e) => e.name);

const badMeta = blockDirs.filter((d) => {
  const f = path.join(plugin, "src/blocks", d, "block.json");
  if (!fs.existsSync(f)) return false;
  return JSON.parse(fs.readFileSync(f, "utf8")).textdomain !== DOMAIN;
});

ok(blockDirs.length > 0, "found block definitions (" + blockDirs.length + ")");
ok(badMeta.length === 0, "every block.json declares the right textdomain", badMeta.join(", "));

console.log("\n=== TRANSLATION FILES ARE NAMED FOR THE DOMAIN ===");

// WordPress resolves "{domain}-{locale}.mo". A file named for anything else is
// never found, however complete it is.
const langs = fs.readdirSync(path.join(plugin, "languages"));
const misnamed = langs.filter((f) => /\.(po|mo)$/.test(f) && !f.startsWith(DOMAIN + "-"));

ok(langs.length > 0, "languages/ has files (" + langs.length + ")");
ok(misnamed.length === 0, "every .po/.mo is prefixed with the text domain", misnamed.join(", "));
ok(
  langs.includes(DOMAIN + ".pot"),
  "the POT is named " + DOMAIN + ".pot",
  langs.filter((f) => f.endsWith(".pot")).join(", ")
);

const pkg = JSON.parse(fs.readFileSync(path.join(plugin, "package.json"), "utf8"));
ok(
  (pkg.scripts.i18n || "").includes("scripts/i18n.mjs"),
  "the translation files are built through scripts/i18n.mjs",
  pkg.scripts.i18n
);

console.log("\n=== THE TEMPLATE COVERS WHAT SHIPS ===");

// WP-CLI's JS parser cannot read build/admin-dashboard.js (a bundled
// dependency uses `[...new Set(x)]`), and it skips the file without failing.
// scripts/i18n.mjs recovers those strings from source; if that ever stops
// working the dashboard silently goes back to English-only, so assert it here.
const potPath = path.join(plugin, "languages", DOMAIN + ".pot");

if (!fs.existsSync(potPath)) {
  ok(false, "languages/" + DOMAIN + ".pot exists");
} else {
  const pot = fs.readFileSync(potPath, "utf8");
  const ids = (pot.match(/^msgid "/gm) || []).length;

  // About 390 in the WordPress.org plugin, over 900 with the Pro profession
  // blocks. Either way a template that lost a bundle drops far below this.
  ok(ids > 300, "the template carries the plugin's strings (" + ids + ")");
  ok(
    pot.includes("X-Domain: " + DOMAIN),
    "the template declares the right domain in its own header"
  );
  ok(
    !/Project-Id-Version: [^\n]*1\.0\.6/.test(pot),
    "the template is not the stale 1.0.6 one"
  );

  const dashRefs = (pot.match(/build\/admin-dashboard\.js/g) || []).length;
  ok(dashRefs > 50, "the admin dashboard's strings are in the template (" + dashRefs + " refs)");

  for (const s of ["Getting Started", "Plugin active", "View Demos", "Start Now"]) {
    ok(pot.includes('msgid "' + s + '"'), 'dashboard string extracted: "' + s + '"');
  }
}

console.log("\n========================================");
console.log("  PASSED: " + pass + "    FAILED: " + fail);
console.log("========================================");
process.exit(fail ? 1 : 0);
