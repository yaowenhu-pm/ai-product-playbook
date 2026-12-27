import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";

const groups = [
  { directory: "model", text: "模型能力与边界", part: 1, partLabel: "第一部 · 模型能力与边界", kicker: "第一部", numbered: true },
  { directory: "platform", text: "Agent 系统与平台", part: 2, partLabel: "第二部 · Agent 系统与平台", kicker: "第二部", numbered: true },
  { directory: "applications", text: "产品与应用", part: 3, partLabel: "第三部 · 产品与应用", kicker: "第三部", numbered: true },
  { directory: "toolkit", text: "工具箱", part: null, partLabel: "工具箱", kicker: "附录", numbered: false },
  { directory: "cases", text: "案例库", part: null, partLabel: "案例库", kicker: "案例", numbered: false },
];

const titleOf = async (path) => {
  const markdown = await readFile(path, "utf8");
  const readingTitle = markdown.match(/^<!-- reading-title: (.+) -->$/m)?.[1];
  return readingTitle ?? markdown.match(/^#\s+(.+)$/m)?.[1] ?? path.split("/").at(-1).replace(/\.md$/, "");
};

const contentGroups = await Promise.all(
  groups.map(async (group) => {
    const files = (await readdir(group.directory))
      .filter((file) => file.endsWith(".md") && file !== "README.md")
      .sort((left, right) => left.localeCompare(right, "zh-CN", { numeric: true }));

    return {
      ...group,
      items: await Promise.all(
        files.map(async (file) => ({
          title: await titleOf(resolve(group.directory, file)),
          link: `/${group.directory}/${file.replace(/\.md$/, "")}`,
        })),
      ),
    };
  }),
);

const contentCount = contentGroups
  .filter((group) => group.numbered)
  .reduce((sum, group) => sum + group.items.length, 0);
const supplementaryCount = contentGroups
  .filter((group) => !group.numbered)
  .reduce((sum, group) => sum + group.items.length, 0);

if (contentCount === 0) throw new Error("未找到可发布的 Playbook 正文");

let chapter = 1;
for (const group of contentGroups) {
  if (!group.numbered) {
    group.chapterRange = null;
    group.chapterLabel = `${group.items.length} 篇`;
    group.items = group.items.map((item) => ({ ...item, chapter: null, text: item.title }));
    continue;
  }

  group.chapterRange = [chapter, chapter + group.items.length - 1];
  group.chapterLabel = group.chapterRange[0] === group.chapterRange[1]
    ? `第 ${group.chapterRange[0]} 章`
    : `第 ${group.chapterRange[0]}–${group.chapterRange[1]} 章`;
  group.items = group.items.map((item) => ({
    ...item,
    chapter: chapter++,
    text: `第 ${chapter - 1} 章 · ${item.title}`,
  }));
}

// Only rewrite the chapter marker. A missing or malformed heading needs editorial review.
const chapterUpdates = [];
const routes = new Set();
for (const group of contentGroups) {
  for (const item of group.items) {
    routes.add(item.link);
    if (!group.numbered) continue;
    const path = item.link.slice(1) + ".md";
    const source = await readFile(path, "utf8");
    const marker = /^> \*\*第[一二三]部 · [^\r\n]+ · 第\d+章\*\*$/gm;
    if (source.match(marker)?.length !== 1) throw new Error(`${path} 缺少唯一章首标记`);
    const expected = source.replace(marker, `> **${group.partLabel} · 第${item.chapter}章**`);
    if (source !== expected) chapterUpdates.push([path, expected]);
  }
}

const readingPaths = [
  { question: "一个 AI 功能可以上线了吗？", result: "写出能复测的验收样例。",
    steps: [["画能力边界", "/model/01-designing-with-model-boundaries"], ["验证输出", "/model/03-uncertainty-and-validation"]] },
  { question: "自动任务漏跑或重复了怎么办？", result: "列出中断后的恢复办法。",
    steps: [["检查任务可靠性", "/platform/03-agent-reliability"], ["看增量镜像案例", "/cases/02-incremental-mirroring"]] },
  { question: "团队真的用起来了吗？", result: "找出首次使用卡住的步骤。",
    steps: [["定义有效使用", "/applications/03-adoption-metrics"], ["观察首次任务", "/applications/05-task-delegation-and-first-use"]] },
];
for (const { steps } of readingPaths) {
  for (const [, link] of steps) {
    if (!routes.has(link)) throw new Error(`选读链接没有对应文章：${link}`);
  }
}
const readingList = readingPaths.map(({ question, result, steps }) =>
  `- **${question}** ${steps.map(([label, link]) => `[${label}](${link.slice(1)}.md)`).join(" → ")}。${result}`
).join("\n");

const catalog = contentGroups
  .map(({ chapterLabel, items, partLabel, numbered }) => {
    if (!numbered) {
      return `### ${partLabel}（${chapterLabel}）\n\n| 内容 |\n| --- |\n${items.map(({ title, link }) => `| [${title}](${link.slice(1)}.md) |`).join("\n")}`;
    }

    return `### ${partLabel}（${chapterLabel}）\n\n| 章节 | 文章 |\n| --- | --- |\n${items.map(({ chapter: itemChapter, title, link }) => `| 第 ${itemChapter} 章 | [${title}](${link.slice(1)}.md) |`).join("\n")}`;
  })
  .join("\n\n");

const readme = await readFile("README.md", "utf8");
if (!readme.includes("<!-- CONTENTS:START -->") || !readme.includes("<!-- CONTENTS:END -->")) {
  throw new Error("README.md 缺少自动目录标记");
}

const outputs = [
  ...chapterUpdates,
  [".vitepress/generated/content-index.ts", `// 由 scripts/generate-content-index.mjs 自动生成，请勿手动编辑。\nexport const contentGroups = ${JSON.stringify(contentGroups, null, 2)} as const;\nexport const readingPaths = ${JSON.stringify(readingPaths, null, 2)} as const;\nexport const contentCount = ${contentCount};\nexport const supplementaryCount = ${supplementaryCount};\n`],
  ["README.md", readme.replace(/<!-- CONTENTS:START -->[\s\S]*<!-- CONTENTS:END -->/, `<!-- CONTENTS:START -->\n\n## 按问题选读\n\n${readingList}\n\n## 全书目录\n\n${catalog}\n\n<!-- CONTENTS:END -->`)],
];

if (process.argv.includes("--check")) {
  for (const [path, expected] of outputs) {
    const actual = await readFile(path, "utf8").catch((error) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    if (actual.replace(/\r\n/g, "\n") !== expected.replace(/\r\n/g, "\n")) {
      throw new Error(`${path} 已过期，请运行 npm run docs:prepare 并提交生成结果。`);
    }
  }
  console.log(`目录检查通过：${contentCount} 章正文与 ${supplementaryCount} 篇工具/案例。`);
} else {
  await mkdir(".vitepress/generated", { recursive: true });
  for (const [path, content] of outputs) await writeFile(path, content);
  console.log(`已索引 ${contentCount} 章正文与 ${supplementaryCount} 篇工具/案例，已更新仓库总目录。`);
}
