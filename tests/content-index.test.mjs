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
    for (const directory of ["model", "platform", "applications", "toolkit", "cases"]) {
      await mkdir(join(cwd, directory));
      await writeFile(join(cwd, directory, "01-example.md"), `# ${directory} example\n`);
    }
    await writeFile(join(cwd, "README.md"), "# Book\n<!-- CONTENTS:START -->\n<!-- CONTENTS:END -->\n");
    assert.equal(run().status, 0);
    assert.equal(run("--check").status, 0);
    const readme = await readFile(join(cwd, "README.md"), "utf8");
    const index = await readFile(join(cwd, ".vitepress/generated/content-index.ts"), "utf8");
    await writeFile(join(cwd, "model/01-example.md"), "# Changed title\n");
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
    await rm(join(cwd, ".vitepress/generated/content-index.ts"));
    assert.notEqual(run("--check").status, 0, "missing generated output must fail");
  } finally {
    await rm(cwd, { recursive: true, force: true });
  }
});
