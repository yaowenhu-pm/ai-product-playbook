import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { spawnSync } from "node:child_process";
import test from "node:test";

test("index check detects stale outputs without rewriting them, then accepts regeneration", async () => {
  const cwd = await mkdtemp(join(tmpdir(), "playbook-index-"));
  const script = fileURLToPath(new URL("../scripts/generate-content-index.mjs", import.meta.url));
  const run = (...args) => spawnSync(process.execPath, [script, ...args], { cwd, encoding: "utf8" });
  try {
    const articles = [
      "model/01-designing-with-model-boundaries.md",
      "model/03-uncertainty-and-validation.md",
      "platform/03-agent-reliability.md",
      "applications/03-adoption-metrics.md",
      "applications/05-task-delegation-and-first-use.md",
      "cases/02-incremental-mirroring.md",
      "toolkit/01-example.md",
    ];
    const chapter = title => `# ${title}\n\n> **第一部 · 模型能力与边界 · 第1章**\n>\n> 撰写日期：2026-08-31\n`;
    for (const article of articles) {
      await mkdir(join(cwd, article.split("/")[0]), { recursive: true });
      await writeFile(join(cwd, article), chapter(article));
    }
    await writeFile(join(cwd, "README.md"), "# Book\n<!-- CONTENTS:START -->\n<!-- CONTENTS:END -->\n");
    assert.equal(run().status, 0);
    assert.equal(run("--check").status, 0);
    const readme = await readFile(join(cwd, "README.md"), "utf8");
    const index = await readFile(join(cwd, ".vitepress/generated/content-index.ts"), "utf8");
    await writeFile(join(cwd, articles[0]), chapter("Changed title"));
    const stale = run("--check");
    assert.notEqual(stale.status, 0);
    assert.match(stale.stderr, /docs:prepare/);
    assert.equal(await readFile(join(cwd, "README.md"), "utf8"), readme);
    assert.equal(await readFile(join(cwd, ".vitepress/generated/content-index.ts"), "utf8"), index);
    assert.equal(run().status, 0);
    assert.equal(run("--check").status, 0);
    assert.match(await readFile(join(cwd, "README.md"), "utf8"), /Changed title/);
    await writeFile(join(cwd, "README.md"), readme);
    assert.notEqual(run("--check").status, 0, "stale README must also fail independently");
    assert.equal(run().status, 0);
    const third = join(cwd, articles[2]);
    const expected = await readFile(third, "utf8");
    assert.match(expected, /第二部 · Agent 系统与平台 · 第3章/);
    await writeFile(third, expected.replace("第3章", "第6章"));
    assert.notEqual(run("--check").status, 0);
    assert.match(await readFile(third, "utf8"), /第6章/);
    assert.equal(run().status, 0);
    assert.equal(await readFile(third, "utf8"), expected);
    await writeFile(join(cwd, "model/02-added.md"), chapter("Inserted"));
    assert.notEqual(run("--check").status, 0);
    assert.equal(run().status, 0);
    assert.match(await readFile(third, "utf8"), /第4章/);
    assert.match(await readFile(third, "utf8"), /撰写日期：2026-08-31/);
    assert.equal(run("--check").status, 0);
    await rm(join(cwd, ".vitepress/generated/content-index.ts"));
    assert.notEqual(run("--check").status, 0, "missing generated output must fail");
    await rm(join(cwd, articles[0]));
    assert.match(run().stderr, /选读链接/);
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
