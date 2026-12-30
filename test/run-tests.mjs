#!/usr/bin/env node
// Test suite for agent-rules-lite. Zero dependencies. Run: node test/run-tests.mjs
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const CLI = path.join(ROOT, "bin", "agent-rules-lite.mjs");
let passed = 0;
const failures = [];

function cli(args, cwd) {
  const r = spawnSync(process.execPath, [CLI, ...args], { cwd, encoding: "utf8" });
  return { code: r.status, out: r.stdout + r.stderr };
}
function tmp() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "arl-"));
}
function read(p) {
  return fs.readFileSync(p, "utf8");
}
function test(name, fn) {
  try {
    fn();
    passed++;
    console.log(`  ok   ${name}`);
  } catch (e) {
    failures.push(name);
    console.log(`  FAIL ${name}\n       ${e.message}`);
  }
}
function assert(cond, msg) {
  if (!cond) throw new Error(msg);
}

test("sync writes every target file", () => {
  const d = tmp();
  const r = cli(["sync", "--project", d]);
  assert(r.code === 0, r.out);
  for (const f of [
    "AGENTS.md",
    "CLAUDE.md",
    ".cursor/rules/01-architecture-boundaries.mdc",
    ".cursor/rules/02-typescript-strict-safety.mdc",
    ".cursor/rules/07-testing-and-regression-gates.mdc",
    ".claude/skills/seven-phase-bug-hunter/SKILL.md",
    ".agents/skills/seven-phase-bug-hunter/SKILL.md",
    ".claude/skills/test-first-feature-builder/SKILL.md",
    ".agents/skills/test-first-feature-builder/SKILL.md",
  ]) assert(fs.existsSync(path.join(d, f)), `missing ${f}`);
});

test("CLAUDE.md imports AGENTS.md outside any code fence", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const lines = read(path.join(d, "CLAUDE.md")).split("\n");
  assert(lines.includes("@AGENTS.md"), "no @AGENTS.md line");
});

test("Cursor rules use .mdc with valid frontmatter and quoted globs", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const ts = read(path.join(d, ".cursor/rules/02-typescript-strict-safety.mdc"));
  assert(ts.startsWith("---\n"), "no frontmatter");
  assert(/\ndescription: "/.test(ts), "description not quoted");
  assert(/\nglobs: "\*\*\/\*\.ts,\*\*\/\*\.tsx"\n/.test(ts), "globs not quoted: " + ts.split("\n").slice(0, 5).join(" | "));
  assert(/\nalwaysApply: false\n/.test(ts), "alwaysApply missing");
  const arch = read(path.join(d, ".cursor/rules/01-architecture-boundaries.mdc"));
  assert(/\nalwaysApply: true\n/.test(arch) && !/\nglobs:/.test(arch), "always-apply rule should omit ignored globs");
});

test("skills keep name and description frontmatter", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const s = read(path.join(d, ".agents/skills/seven-phase-bug-hunter/SKILL.md"));
  assert(/^---\nname: seven-phase-bug-hunter\ndescription: .+\n---\n/.test(s), "frontmatter changed");
});

test("second sync changes nothing", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const before = read(path.join(d, "AGENTS.md")) + read(path.join(d, "CLAUDE.md"));
  const r = cli(["sync", "--project", d]);
  assert(r.code === 0 && !/\[(create|update|adopt)/.test(r.out), r.out);
  assert(before === read(path.join(d, "AGENTS.md")) + read(path.join(d, "CLAUDE.md")), "content changed");
});

test("dry run writes nothing", () => {
  const d = tmp();
  const r = cli(["sync", "--project", d, "--dry-run"]);
  assert(r.code === 0, r.out);
  assert(fs.readdirSync(d).length === 0, "dry run wrote files");
});

test("existing AGENTS.md and CLAUDE.md text is kept", () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, "AGENTS.md"), "# Mine\n\n- Keep me.\n");
  fs.writeFileSync(path.join(d, "CLAUDE.md"), "## Claude only\n\n- Plan first.\n");
  const r = cli(["sync", "--project", d]);
  assert(r.code === 0, r.out);
  const a = read(path.join(d, "AGENTS.md"));
  assert(a.includes("- Keep me.") && a.indexOf("agent-rules-lite:begin") < a.indexOf("- Keep me."), "existing AGENTS.md lost or misplaced");
  assert(read(path.join(d, "CLAUDE.md")).includes("- Plan first."), "existing CLAUDE.md lost");
});

test("text outside the managed block survives a re-sync after the source changes", () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, "CLAUDE.md"), "## Claude only\n");
  cli(["init", "--project", d]);
  cli(["sync", "--project", d]);
  fs.appendFileSync(path.join(d, "CLAUDE.md"), "\n## Added later\n");
  fs.appendFileSync(path.join(d, "agent-rules/rules/01-architecture-boundaries.md"), "\n- New rule line.\n");
  const r = cli(["sync", "--project", d]);
  assert(r.code === 0, r.out);
  const c = read(path.join(d, "CLAUDE.md"));
  assert(c.includes("## Claude only") && c.includes("## Added later"), "hand-written text lost");
  assert(read(path.join(d, "AGENTS.md")).includes("- New rule line."), "source edit not propagated");
});

test("check passes after sync and fails after a generated file is edited", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  let r = cli(["check", "--project", d]);
  assert(r.code === 0, r.out);
  fs.appendFileSync(path.join(d, ".cursor/rules/02-typescript-strict-safety.mdc"), "\n- hand edit\n");
  r = cli(["check", "--project", d]);
  assert(r.code === 1 && /drift/.test(r.out), r.out);
  cli(["sync", "--project", d]);
  r = cli(["check", "--project", d]);
  assert(r.code === 0, "sync did not repair drift: " + r.out);
});

test("check fails when the managed block in AGENTS.md is edited", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const p = path.join(d, "AGENTS.md");
  fs.writeFileSync(p, read(p).replace("Separate pure domain logic", "Mix domain logic"));
  const r = cli(["check", "--project", d]);
  assert(r.code === 1 && /drift/.test(r.out), r.out);
});

test("a rule file written by someone else is not overwritten without --force", () => {
  const d = tmp();
  fs.mkdirSync(path.join(d, ".cursor/rules"), { recursive: true });
  const p = path.join(d, ".cursor/rules/01-architecture-boundaries.mdc");
  fs.writeFileSync(p, "---\nalwaysApply: true\n---\nmy own rule\n");
  let r = cli(["sync", "--project", d]);
  assert(r.code === 1 && /conflict/.test(r.out), r.out);
  assert(read(p).includes("my own rule"), "foreign file overwritten");
  r = cli(["sync", "--project", d, "--force"]);
  assert(r.code === 0 && !read(p).includes("my own rule"), "--force did not overwrite");
});

test("damaged markers stop the sync instead of duplicating content", () => {
  const d = tmp();
  cli(["sync", "--project", d]);
  const p = path.join(d, "AGENTS.md");
  fs.writeFileSync(p, read(p).replace("<!-- agent-rules-lite:end -->", ""));
  const r = cli(["sync", "--project", d]);
  assert(r.code === 1 && /error/.test(r.out), r.out);
});

test("a removed source rule is reported as an orphan", () => {
  const d = tmp();
  cli(["init", "--project", d]);
  cli(["sync", "--project", d]);
  fs.rmSync(path.join(d, "agent-rules/rules/07-testing-and-regression-gates.md"));
  const r = cli(["check", "--project", d]);
  assert(r.code === 1 && /orphan/.test(r.out), r.out);
});

test("init refuses to overwrite an existing agent-rules folder", () => {
  const d = tmp();
  assert(cli(["init", "--project", d]).code === 0, "init failed");
  assert(fs.existsSync(path.join(d, "agent-rules/rules/02-typescript-strict-safety.md")), "rules not copied");
  assert(cli(["init", "--project", d]).code === 1, "second init should refuse");
});

test("CRLF files are handled", () => {
  const d = tmp();
  fs.writeFileSync(path.join(d, "AGENTS.md"), "# Mine\r\n\r\n- Keep me.\r\n");
  cli(["sync", "--project", d]);
  const r = cli(["sync", "--project", d]);
  assert(r.code === 0 && (read(path.join(d, "AGENTS.md")).match(/agent-rules-lite:begin/g) || []).length === 1, "block duplicated");
});

console.log(`\n${passed} passed, ${failures.length} failed`);
process.exit(failures.length ? 1 : 0);
