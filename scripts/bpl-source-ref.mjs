/**
 * `npm run bpl:check` / `npm run bpl:stamp`: runs bpl-tools' bin/source-ref.sh
 * (check | stamp | verify | confirm) with a bash that works on this machine.
 *
 * On Windows, `bash` on PATH is usually C:\Windows\System32\bash.exe, the
 * Windows Subsystem for Linux launcher. Without a Linux distribution it fails
 * outright, and with one it cannot read the script's Windows line endings. Git
 * for Windows ships its own bash, which this finds through `git --exec-path`.
 * Set BPL_BASH to the path of another bash to use that instead.
 *
 * The same file is in every bPlugins block with a Pro version.
 */
import { execFileSync, spawnSync } from "node:child_process";
import { existsSync } from "node:fs";
import { dirname, join, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const SCRIPT = resolve(ROOT, "..", "bpl-tools", "bin", "source-ref.sh");

const findBash = () => {
  if (process.env.BPL_BASH) return process.env.BPL_BASH;
  if ("win32" !== process.platform) return "bash";

  const candidates = [];

  try {
    // C:/Program Files/Git/mingw64/libexec/git-core -> C:/Program Files/Git
    const gitRoot = resolve(execFileSync("git", ["--exec-path"], { encoding: "utf8" }).trim(), "..", "..", "..");
    candidates.push(join(gitRoot, "bin", "bash.exe"), join(gitRoot, "usr", "bin", "bash.exe"));
  } catch (e) {
    // No git on PATH: try the default install folder below.
  }

  candidates.push(join(process.env.ProgramFiles || "C:\\Program Files", "Git", "bin", "bash.exe"));

  return candidates.find((file) => existsSync(file));
};

if (!existsSync(SCRIPT)) {
  console.error(`bpl-tools: ${SCRIPT} not found. Clone bpl-tools beside this plugin (github.com/bPlugins/bpl-tools).`);
  process.exit(1);
}

const bash = findBash();

if (!bash) {
  console.error("bpl-tools: no bash found. Install Git for Windows, or set BPL_BASH to the path of a bash.exe.");
  process.exit(1);
}

const result = spawnSync(bash, [SCRIPT.split(sep).join("/"), ...process.argv.slice(2)], { cwd: ROOT, stdio: "inherit" });

process.exit(null === result.status ? 1 : result.status);
