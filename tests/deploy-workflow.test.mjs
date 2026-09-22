import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { parse } from "yaml";
import picomatch from "picomatch";

const workflow = parse(await readFile(new URL("../.github/workflows/deploy-pages.yml", import.meta.url), "utf8"));
const generator = await readFile(new URL("../scripts/generate-content-index.mjs", import.meta.url), "utf8");
const directories = [...generator.matchAll(/directory: "([^"]+)"/g)].map((match) => match[1]);
const selects = picomatch(workflow.on.push.paths, { dot: true });

test("every generator content directory triggers a deployment", () => {
  assert.ok(directories.length > 0);
  for (const directory of directories) {
    assert.ok(selects(`${directory}/01-chapter.md`), directory);
    assert.ok(selects(`${directory}/images/example.png`), `${directory} asset`);
  }
});

test("site configuration and workflow fixes trigger deployment", () => {
  for (const path of [".vitepress/config.ts", ".vitepress/theme/components/VisitStats.vue",
    "scripts/generate-content-index.mjs", "index.md", "package.json", "package-lock.json",
    ".github/workflows/deploy-pages.yml"]) assert.ok(selects(path), path);
});

test("unrelated files and retired directories do not trigger deployment", () => {
  for (const path of ["README.md", "AGENTS.md", "LICENSE", "inbox/draft.md",
    "workers/visit-counter.js", "tests/visit-counter.test.mjs", "product-notes/old.md",
    "agent/old.md", "prompts/old.md", "skills/old.md", "learning/old.md", "resources/old.md"]) {
    assert.equal(selects(path), false, path);
  }
});

test("deployment retains scheduling, manual dispatch, permissions, and concurrency", () => {
  assert.deepEqual(workflow.on.push.branches, ["main"]);
  assert.deepEqual(workflow.on.schedule, [{ cron: "0 3 * * *" }]);
  assert.ok(Object.hasOwn(workflow.on, "workflow_dispatch"));
  assert.deepEqual(workflow.permissions, { contents: "read", pages: "write", "id-token": "write" });
  assert.deepEqual(workflow.concurrency, { group: "pages", "cancel-in-progress": false });
  const commands = workflow.jobs.build.steps.map((step) => step.run).filter(Boolean);
  assert.ok(commands.indexOf("npm run check") > commands.indexOf("npm ci"));
  assert.ok(commands.indexOf("npm run check") < commands.indexOf("npm run docs:build"));
});
