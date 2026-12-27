import { defineConfig } from "vitepress";
import { contentGroups } from "./generated/content-index";

const directoryStateScript = `try {
  const root = document.documentElement;
  root.classList.toggle("sidebar-collapsed", localStorage.getItem("playbook-sidebar-collapsed") === "true");
  root.classList.toggle("outline-collapsed", localStorage.getItem("playbook-outline-collapsed") === "true");
} catch {}`;

export default defineConfig({
  lang: "zh-CN",
  title: "AI Product Playbook",
  description: "胡耀文（Yaowen Hu）的 AI 产品经理实践手册，记录产品判断、Agent 系统与真实问题。",
  base: "/ai-product-playbook/",
  cleanUrls: true,
  srcExclude: ["inbox/**", "README.md"],
  head: [["script", {}, directoryStateScript]],
  themeConfig: {
    nav: [
      { text: "首页", link: "/" },
      { text: "目录", link: "/#contents" },
    ],
    sidebar: contentGroups.map(({ partLabel, items }) => ({ text: partLabel, items })),
    aside: "left",
    outline: { level: [2, 3], label: "本页目录" },
    sidebarMenuLabel: "全书目录",
    returnToTopLabel: "返回顶部",
    skipToContentLabel: "跳到正文",
    darkModeSwitchLabel: "外观",
    lightModeSwitchTitle: "切换到浅色模式",
    darkModeSwitchTitle: "切换到深色模式",
    docFooter: { prev: "上一章", next: "下一章" },
    footer: { message: "MIT License", copyright: "© 2026 胡耀文" },
  },
});
