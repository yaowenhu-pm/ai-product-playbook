<script setup lang="ts">
import { readingPaths } from "../../generated/content-index";
import { withBase } from "vitepress";
</script>

<template>
  <main class="home-hero">
    <p class="eyebrow">AI PRODUCT PLAYBOOK · 2026</p>
    <h1>AI 产品经理<br />实践手册</h1>
    <p class="subtitle">模型连续演示成功十次，能放进正式流程吗？</p>
    <p class="intro">从手头的问题开始，沿着两篇文章完成一次判断。</p>
    <nav class="reading-paths" aria-label="按问题选读">
      <section v-for="path in readingPaths" :key="path.question">
        <h2>{{ path.question }}</h2>
        <div>
          <template v-for="([label, link], i) in path.steps" :key="link">
            <span v-if="i" aria-hidden="true"> → </span>
            <a :href="withBase(link)">{{ label }}</a>
          </template>
        </div>
        <p>{{ path.result }}</p>
      </section>
    </nav>
    <div class="home-links">
      <a class="start" :href="withBase('/model/01-designing-with-model-boundaries')">从第一章开始 <span aria-hidden="true">→</span></a>
      <a class="directory-link" href="#contents">按目录浏览 <span aria-hidden="true">↓</span></a>
      <a class="github-link" href="https://github.com/yaowenhu-pm/ai-product-playbook">GitHub <span aria-hidden="true">↗</span></a>
    </div>
  </main>
</template>
