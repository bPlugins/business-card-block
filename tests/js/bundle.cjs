// The editor bundles quietly grew to 4.3 MB each because a barrel import
// dragged the Ace code editor into all fifteen of them, for a plugin that
// never shows a code editor. Nothing failed — the plugin worked, the zip just
// got huge, which is exactly the kind of regression nobody notices until a
// customer cannot upload the file. These assertions make it noisy.
const fs = require("fs");
const path = require("path");

const plugin = path.join(__dirname, "..", "..");
const blocks = path.join(plugin, "build", "blocks");

let pass = 0, fail = 0;
const ok = (c, l, x = "") => {
  c ? (pass++, console.log("  PASS  " + l))
    : (fail++, console.log("  FAIL  " + l + (x ? "  --> " + x : "")));
};

if (!fs.existsSync(blocks)) {
  console.log("  build/blocks missing - run `npm run build` first");
  process.exit(1);
}

const dirs = fs.readdirSync(blocks).filter((d) => fs.existsSync(path.join(blocks, d, "index.js")));

console.log("=== NO CODE EDITOR IN THE EDITOR BUNDLES ===");

// Ace arrives through bare side-effect imports in bpl-tools' CustomCodeEditor,
// which tree-shaking cannot drop. Its mode and snippet payloads are the
// signature.
const withAce = dirs.filter((d) => {
  const s = fs.readFileSync(path.join(blocks, d, "index.js"), "utf8");
  return /ace\/mode\/css/.test(s) || /snippet bdi:m/.test(s);
});

ok(dirs.length > 0, "found editor bundles (" + dirs.length + ")");
ok(withAce.length === 0, "no editor bundle contains the Ace editor", withAce.join(", "));

console.log("\n=== EDITOR BUNDLE SIZE BUDGET ===");

// Set just above the current ~3.3 MB. This is a tripwire, not a target: if a
// bundle crosses it, something large was pulled in by accident again.
const BUDGET_MB = 3.8;
const oversize = [];
let largest = 0;

for (const d of dirs) {
  const mb = fs.statSync(path.join(blocks, d, "index.js")).size / 1048576;
  largest = Math.max(largest, mb);
  if (mb > BUDGET_MB) oversize.push(d + " (" + mb.toFixed(2) + " MB)");
}

ok(
  oversize.length === 0,
  "every editor bundle is under " + BUDGET_MB + " MB (largest " + largest.toFixed(2) + " MB)",
  oversize.join(", ")
);

console.log("\n=== THE SLIM BARRELS COVER EVERY IMPORT ===");

// webpack redirects "bpl-tools/Components" to src/utils/bpl. If a new file
// imports a component the slim barrel does not re-export, webpack only warns
// and the control silently renders as undefined at runtime.
const srcFiles = [];
const walk = (d) => {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const f = path.join(d, e.name);
    if (e.isDirectory()) walk(f);
    else if (e.name.endsWith(".js")) srcFiles.push(f);
  }
};
walk(path.join(plugin, "src"));

const importRe = new RegExp(
  'import\\s*\\{([^}]*)\\}\\s*from\\s*"([^"]*bpl-tools/Components(?:/Deprecated)?)"',
  "g"
);

const wanted = { main: new Set(), deprecated: new Set() };
for (const f of srcFiles) {
  const s = fs.readFileSync(f, "utf8");
  let m;
  while ((m = importRe.exec(s))) {
    const key = m[2].endsWith("/Deprecated") ? "deprecated" : "main";
    for (const raw of m[1].split(",")) {
      const n = raw.trim().split(/\s+as\s+/)[0].trim();
      if (n) wanted[key].add(n);
    }
  }
}

const exported = (rel) => {
  const s = fs.readFileSync(path.join(plugin, rel), "utf8");
  const out = new Set();
  const re = /export\s*\{([^}]*)\}/g;
  let m;
  while ((m = re.exec(s))) {
    for (const raw of m[1].split(",")) {
      const parts = raw.trim().split(/\s+as\s+/);
      const n = (parts[1] || parts[0] || "").trim();
      if (n) out.add(n);
    }
  }
  return out;
};

for (const [key, rel] of [
  ["main", "src/utils/bpl/Components.js"],
  ["deprecated", "src/utils/bpl/Deprecated.js"],
]) {
  const have = exported(rel);
  const missing = [...wanted[key]].filter((n) => !have.has(n));
  ok(
    missing.length === 0,
    rel + " re-exports every imported component (" + wanted[key].size + " used)",
    "missing: " + missing.join(", ")
  );
}

console.log("\n========================================");
console.log("  PASSED: " + pass + "    FAILED: " + fail);
console.log("========================================");
process.exit(fail ? 1 : 0);
