/**
 * Generate the derived changelogs from readme.txt.
 *
 * readme.txt is the canonical changelog — it is what wordpress.org publishes.
 * There were three copies of it: readme.txt, the admin dashboard, and
 * readme.md. They had drifted on entries and on dates. This makes readme.txt
 * the single source and regenerates the other two from it:
 *
 *   src/admin/utils/changelog.json   the admin dashboard
 *   readme.md                        the repo-facing changelog
 *
 *   node scripts/sync-changelog.mjs [--check]
 *
 * --check exits non-zero if either generated file is stale, for CI.
 *
 * Bullet prefixes in readme.txt ("New:", "Improvement:", "Security:", "Fix:")
 * become the section headings in readme.md, so one well-written line in
 * readme.txt produces a correctly filed entry in both outputs.
 */

import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const readme = join(root, "readme.txt");
const target = join(root, "src/admin/utils/changelog.json");
const markdown = join(root, "readme.md");

const text = readFileSync(readme, "utf8");

const section = text.split(/^==\s*Changelog\s*==\s*$/m)[1];
if (!section) {
  console.error("sync-changelog: no '== Changelog ==' section in readme.txt");
  process.exit(1);
}

// Stop at the next top-level == Heading == if one follows the changelog.
const body = section.split(/^==\s[^=]+\s==\s*$/m)[0];

const entries = [];
// "= 2.2.0 - 20 August 2026 =" or "= 2.2.0 ="
const re = /^=\s*(.+?)\s*=\s*$/gm;
const marks = [...body.matchAll(re)];

marks.forEach((mark, i) => {
  const heading = mark[1].trim();
  const start = mark.index + mark[0].length;
  const end = i + 1 < marks.length ? marks[i + 1].index : body.length;

  const list = body
    .slice(start, end)
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l.startsWith("*"))
    // Drop the "*" marker; the "New:"/"Fix:" prefix is kept, since the
    // dashboard shows it and readme.md files on it.
    .map((l) => l.replace(/^\*\s*/, "").trim())
    .filter(Boolean);

  if (list.length) {
    entries.push({ version: heading, type: "update", list });
  }
});

if (!entries.length) {
  console.error("sync-changelog: parsed zero entries — refusing to write");
  process.exit(1);
}

const json = JSON.stringify(entries, null, 2) + "\n";

/**
 * Per-release summary lines already written in readme.md, keyed by version.
 *
 * These are hand-written and worth keeping, so they are carried across rather
 * than lost when the file is regenerated. Everything else is derived.
 *
 * @return {Map<string, string>}
 */
const existingSummaries = () => {
  const map = new Map();

  if (!existsSync(markdown)) {
    return map;
  }

  // Normalise line endings first: the committed file uses CRLF, and matching
  // "\n\n" against "\r\n\r\n" silently found nothing — which quietly dropped
  // every summary on the first regeneration.
  const md = readFileSync(markdown, "utf8").replace(/\r\n/g, "\n");
  // "## 2.1.1 — 24 June 2026" followed by a blank line then a summary
  // paragraph, but only when that paragraph is not itself a "###" heading.
  const rx = /^##\s+(\S+)[^\n]*\n\n(?!#)([^\n]+)\n/gm;

  for (const m of md.matchAll(rx)) {
    map.set(m[1].trim(), m[2].trim());
  }

  return map;
};

/** readme.txt prefix -> readme.md section heading, in output order. */
const SECTIONS = [
  ["New", "Features"],
  ["Improvement", "Improvements"],
  ["Security", "Security"],
  ["Fix", "Bug Fixes"],
  ["Tweak", "Tweaks"],
];

/** Separators seen between a bullet prefix and its text, across releases. */
const SEPARATORS = [":", "-", "–", "—"];

/**
 * Split one bullet into its section heading and its text.
 *
 * readme.txt has used both "Fix: ..." and "Fix - ..." across releases, so both
 * separators are accepted. Matching only the colon quietly filed a whole
 * release under the generic "Changes" heading.
 *
 * @param {string} item Bullet text, with the "*" marker already stripped.
 * @return {{heading: string, text: string}|null} Section and text, or null
 *                                                when the bullet carries no
 *                                                known prefix.
 */
const classify = (item) => {
  for (const [prefix, heading] of SECTIONS) {
    if (!item.startsWith(prefix)) {
      continue;
    }

    const rest = item.slice(prefix.length).trimStart();
    const sep = SEPARATORS.find((c) => rest.startsWith(c));

    if (sep) {
      return { heading, text: rest.slice(sep.length).trim() };
    }
  }

  return null;
};

/**
 * Render readme.md from the parsed entries.
 *
 * @param {Array} list      Parsed changelog entries.
 * @param {Map}   summaries Hand-written per-release summaries to preserve.
 * @return {string} Markdown.
 */
const renderMarkdown = (list, summaries) => {
  const title = (text.match(/^===\s*(.+?)\s*===\s*$/m) || [, "Business Card Block"])[1];
  const out = [`# ${title} — Changelog`, ""];

  out.push(
    "<!-- Generated from readme.txt by scripts/sync-changelog.mjs. Do not hand-edit:",
    "     edit readme.txt and run `npm run changelog`. Per-release summary lines",
    "     below are preserved across regeneration. -->",
    ""
  );

  for (const entry of list) {
    // "2.2.0 - 20 August 2026" -> version + date
    const m = entry.version.match(/^(\S+)\s*[-–—]\s*(.+)$/);
    const version = m ? m[1] : entry.version;
    const date = m ? m[2] : "";

    out.push(`## ${version}${date ? ` — ${date}` : ""}`, "");

    const summary = summaries.get(version);
    if (summary) {
      out.push(summary, "");
    }

    const grouped = new Map();
    const other = [];

    for (const item of entry.list) {
      const hit = classify(item);

      if (hit) {
        if (!grouped.has(hit.heading)) {
          grouped.set(hit.heading, []);
        }
        grouped.get(hit.heading).push(hit.text);
      } else {
        other.push(item);
      }
    }

    for (const [, heading] of SECTIONS) {
      const items = grouped.get(heading);
      if (items && items.length) {
        out.push(`### ${heading}`, ...items.map((i) => `- ${i}`), "");
      }
    }

    if (other.length) {
      out.push("### Changes", ...other.map((i) => `- ${i}`), "");
    }
  }

  return out.join("\n").replace(/\n{3,}/g, "\n\n").trimEnd() + "\n";
};

const md = renderMarkdown(entries, existingSummaries());

if (process.argv.includes("--check")) {
  const stale = [];

  if (!existsSync(target) || readFileSync(target, "utf8") !== json) {
    stale.push("src/admin/utils/changelog.json");
  }
  if (!existsSync(markdown) || readFileSync(markdown, "utf8") !== md) {
    stale.push("readme.md");
  }

  if (stale.length) {
    console.error(
      `sync-changelog: out of date (${stale.join(", ")}). Run: npm run changelog`
    );
    process.exit(1);
  }

  console.log(`sync-changelog: up to date (${entries.length} entries).`);
  process.exit(0);
}

writeFileSync(target, json);
writeFileSync(markdown, md);

console.log(`sync-changelog: ${entries.length} releases from readme.txt`);
console.log("  -> src/admin/utils/changelog.json");
console.log("  -> readme.md");
console.log(`  newest: ${entries[0].version} (${entries[0].list.length} items)`);
