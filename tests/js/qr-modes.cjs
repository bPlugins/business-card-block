// qrModeCSS is the whole per-card surface of the flip. The contract that
// matters most: it must emit nothing at all unless a card opted in.
const fs = require("fs");
const path = require("path");
const plugin = path.join(__dirname, "..", "..");

const load = (rel, stubs) => {
  let src = fs.readFileSync(path.join(plugin, rel), "utf8").replace(/\r\n/g, "\n");
  src = src.replace(/^import \{([^}]*)\} from "[^"]*";$/gm, (m, names) => {
    return "const {" + names.replace(/\s+/g, " ").trim() + "} = __stubs;";
  });
  // Keep the local name too: a module may call its own exports.
  src = src.replace(/^export const (\w+)/gm, "const $1 = module.exports.$1");
  src = src.replace(/^export default .*$/gm, "");
  const m = { exports: {} };
  new Function("module", "exports", "__stubs", src)(m, m.exports, stubs);
  return m.exports;
};

// The real value checks, and minimal stand-ins for the bpl-tools CSS helpers.
const stubs = {
  ...load("src/utils/cssSafe.js", {}),
  getBackgroundCSS: (b) => (b && b.color ? "background-color: " + b.color + ";" : ""),
  getBorderCSS: (b) => (b && b.radius ? "border-radius: " + b.radius + ";" : ""),
  getShadowCSS: (s) => (s && s.blur ? "0 0 " + s.blur + " " + (s.color || "") : "none"),
};

const { qrModeCSS } = load("src/utils/qrModeStyle.js", stubs);
const { qrStyleCSS: qrStyleCSSFn } = load("src/utils/qrStyle.js", stubs);

let pass = 0, fail = 0;
const ok = (c, l, x = "") => { c ? (pass++, console.log("  PASS  " + l)) : (fail++, console.log("  FAIL  " + l + (x ? "  --> " + x : ""))); };

const base = {
  background: { color: "#0000" },
  border: { radius: "16px" },
  shadow: { blur: "10px", color: "#4527a480" },
  width: "600px",
  businessCard: { height: "0px" },
};
const gen = (qr) => qrModeCSS({ ...base, qr }, "#c1");

console.log("\n=== STANDARD MODE MUST EMIT NOTHING ===");
ok("" === gen({ enable: true, display: "standard" }), "display:standard emits no CSS");
ok("" === gen({ enable: true }), "a legacy qr object with no display key emits no CSS");
ok("" === gen({ enable: false, display: "flip" }), "flip with the QR off emits no CSS");
ok("" === gen({ enable: true, display: "flip" }) === false, "flip with the QR on DOES emit CSS");
ok("" === qrModeCSS({ ...base, qr: { enable: true, display: "flip" } }, ""), "no selector emits no CSS");

console.log("\n=== BACK SHELL MIRRORS THE FRONT ===");
const css = gen({ enable: true, display: "flip", backPosition: "center" });
ok(css.includes(".bcb-flip-backCard"), "targets the back shell");
ok(css.includes("border-radius: 16px"), "reuses the card's radius", css.match(/border-radius:[^;]*/));
ok(css.includes("#4527a480"), "reuses the card's shadow colour");
ok(css.includes("width: 600px"), "reuses the card's width");
ok(css.includes("min-height: auto"), "auto height card stays auto", css.match(/min-height:[^;]*/));

console.log("\n=== PLACEMENT PRESETS ===");
const cases = [
  ["top-left", "flex-start", "flex-start"],
  ["top-right", "flex-start", "flex-end"],
  ["center", "center", "center"],
  ["bottom-center", "flex-end", "center"],
  ["bottom-right", "flex-end", "flex-end"],
];
for (const [pos, ai, jc] of cases) {
  const c = gen({ enable: true, display: "flip", backPosition: pos });
  ok(c.includes("align-items: " + ai) && c.includes("justify-content: " + jc), pos + " -> " + ai + " / " + jc);
}
const bogus = gen({ enable: true, display: "flip", backPosition: "nope" });
ok(bogus.includes("align-items: center"), "unknown preset falls back to centre");

console.log("\n=== CUSTOM PLACEMENT CANNOT OVERFLOW ===");
const c1 = gen({ enable: true, display: "flip", backPosition: "custom", backX: 25, backY: 75 });
ok(c1.includes("left: 25%") && c1.includes("top: 75%"), "coordinates applied");
ok(c1.includes("translate(-25%, -75%)"), "matching negative translate keeps it inside", c1.match(/translate\([^)]*\)/));
for (const v of [0, 50, 100]) {
  const c = gen({ enable: true, display: "flip", backPosition: "custom", backX: v, backY: v });
  ok(c.includes("translate(-" + v + "%, -" + v + "%)"), "x=y=" + v + " cancels exactly");
}
const cc = gen({ enable: true, display: "flip", backPosition: "custom", backX: 900, backY: -40 });
ok(cc.includes("translate(-100%, -0%)"), "out-of-range clamps to 0..100", cc.match(/translate\([^)]*\)/));


console.log("\n=== REVEAL MODE ===");

// A see-through card background would leave the name legible under the code,
// so the overlay has to fall back to a solid ground.
const seeThrough = qrModeCSS(
  { ...base, background: { color: "#0000" }, qr: { enable: true, display: "reveal" } },
  "#c1"
);
ok(seeThrough.includes("background: #fff"), "transparent card gets a solid overlay ground", (seeThrough.match(/background:[^;]*/) || [])[0]);
ok(seeThrough.includes(".bcb-reveal-panel"), "targets the overlay");
ok(seeThrough.includes(".bcb-reveal-trigger"), "gives the trigger the card radius");

const opaque = qrModeCSS(
  { ...base, background: { color: "#3b82f6" }, qr: { enable: true, display: "reveal" } },
  "#c1"
);
ok(opaque.includes("#3b82f6"), "an opaque card keeps its own colour on the overlay", (opaque.match(/background[^;]*/) || [])[0]);

ok("" === qrModeCSS({ ...base, qr: { enable: false, display: "reveal" } }, "#c1"), "reveal with the QR off emits nothing");
ok("" === qrModeCSS({ ...base, qr: { enable: true, display: "nonsense" } }, "#c1"), "an unknown mode emits nothing");

// The modes must not bleed into one another.
const flipOut = qrModeCSS({ ...base, qr: { enable: true, display: "flip" } }, "#c1");
ok(!flipOut.includes("bcb-reveal"), "flip mode emits no reveal rules");
ok(!opaque.includes("bcb-flip"), "reveal mode emits no flip rules");

console.log("\n=== SIZE CONTROL IS HONOURED ===");

// The Size control writes --bcb-qr-size. Every layout that narrows the code
// must do so with min(), because a plain `--_size: 104px` silently beats the
// setting — which is exactly the bug this guards against.
const scss = fs.readFileSync(path.join(plugin, "src/utils/card-shared.scss"), "utf8");
const decls = scss.match(/--_size:[^;]+;/g) || [];

ok(decls.length > 0, "the stylesheet declares --_size at all", String(decls.length));

const overrides = decls.filter((d) => !d.includes("var(--bcb-qr-size"));
ok(0 === overrides.length, "no declaration ignores the Size control", overrides.join(" | "));

const caps = decls.filter((d) => d.includes("min("));
ok(caps.length === decls.length - 1, "every layout-specific value is a cap, not an override", caps.length + " caps of " + decls.length + " declarations");

// And the value the control writes must actually reach the stylesheet.
const sized = qrStyleCSSFn({ ...base, qr: { enable: true, size: 208 } }, "#c1");
ok(sized.includes("--bcb-qr-size: 208px"), "the chosen size is emitted", (sized.match(/--bcb-qr-size:[^;]*/) || [])[0]);


console.log("\n=== NO BYTE-ORDER MARK IN THE DOWNLOAD ===");

// Windows Contacts rejects a .vcf whose first token is not exactly BEGIN. A
// BOM in front of it fails the whole file, so the download blob must be built
// from the vCard text and nothing else.
const runtimeSrc = fs.readFileSync(path.join(plugin, "src/utils/cardRuntime.js"), "utf8");
const blobLine = (runtimeSrc.match(/new Blob\(\[[^\]]*\]/) || [""])[0];

ok(blobLine.length > 0, "found the download blob construction", blobLine);
ok(!/\ufeff/.test(blobLine), "the blob carries no literal BOM character");
ok(!/ufeff/i.test(blobLine), "the blob carries no escaped BOM either", blobLine);
ok(/new Blob\(\[vcard\.text\]/.test(runtimeSrc), "the blob is exactly the vCard text", blobLine);

// The generated fixtures must match what the button produces.
const genSrc = fs.readFileSync(path.join(plugin, "tests/manual/generate.php"), "utf8");
ok(!/xEF.xBB.xBF/.test(genSrc), "the manual fixtures are written without a BOM");

console.log("\n=== AUTHOR VALUES CANNOT LEAVE THEIR DECLARATION ===");
const hostile = qrModeCSS({ ...base, width: "600px} body{display:none} x{", businessCard: { height: "1px;background:url(https://x.example/a.png)" }, qr: { enable: true, display: "flip" } }, "#c1");
ok(!/body\{|url\(/.test(hostile), "a width or height that closes its rule never reaches the CSS", hostile);
ok(/width: auto;/.test(hostile), "the bad width falls back to auto", hostile);
const qrHostile = qrStyleCSSFn({ qr: { enable: true }, contactIconColors: { bg: "red;} body{display:none" }, titleColor: "#123456" }, "#c1");
ok(!/body\{/.test(qrHostile), "a colour that closes its rule never reaches the QR tokens", qrHostile);
ok(/--bcb-qr-accent: #123456;/.test(qrHostile), "the next valid colour is used instead", qrHostile);
const { cssColor, cssLength, cssNumber, cssEasing, cssOneOf } = stubs;
ok("#abc" === cssColor("#abc") && "rgba(0, 0, 0, .5)" === cssColor("rgba(0, 0, 0, .5)") && "" === cssColor("red;x:y"), "cssColor accepts colours only");
ok("12px" === cssLength("12px") && "1.5rem" === cssLength("1.5rem") && "auto" === cssLength("12px}", "auto"), "cssLength accepts lengths only");
ok(0.8 === cssNumber("x", 0.8) && 10 === cssNumber(99, 0, 0, 10), "cssNumber falls back and clamps");
ok("cubic-bezier(0.22, 1, 0.36, 1)" === cssEasing("cubic-bezier(0.22, 1, 0.36, 1)") && "ease" === cssEasing("ease;}"), "cssEasing accepts timing functions only");
ok("center" === cssOneOf("evil", ["left", "center"], "center"), "cssOneOf keeps to its list");

console.log("\n========================================");
console.log("  PASSED: " + pass + "    FAILED: " + fail);
console.log("========================================");
process.exit(fail ? 1 : 0);
