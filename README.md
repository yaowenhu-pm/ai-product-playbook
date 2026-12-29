# AI 产品经理实践手册 · AI Product Playbook

模型连续演示成功十次，能放进正式流程吗？这本手册写给要决定功能能否上线、出错后如何恢复、团队是否真正获益的产品经理。

[在线阅读](https://yaowenhu.cn/ai-product-playbook/) · [作者胡耀文](https://yaowenhu.cn/) · [英文评测与需求模板](https://github.com/yaowenhu-pm/awesome-ai-product-management)

按问题选读，或从模型能力、Agent 系统到实际应用依次阅读。工具箱提供可复制的检查方法，案例库记录具体情境。标明假设或示例的数字用于练习，原始实践的日期保留在章首。

<!-- CONTENTS:START -->

## 按问题选读

- **一个 AI 功能可以上线了吗？** [画能力边界](model/01-designing-with-model-boundaries.md) → [验证输出](model/03-uncertainty-and-validation.md)。写出能复测的验收样例。
- **自动任务漏跑或重复了怎么办？** [检查任务可靠性](platform/03-agent-reliability.md) → [看增量镜像案例](cases/02-incremental-mirroring.md)。列出中断后的恢复办法。
- **团队真的用起来了吗？** [定义有效使用](applications/03-adoption-metrics.md) → [观察首次任务](applications/05-task-delegation-and-first-use.md)。找出首次使用卡住的步骤。

## 全书目录

### 第一部 · 模型能力与边界（第 1–4 章）

| 章节 | 文章 |
| --- | --- |
| 第 1 章 | [用模型的稳定能力设计产品](model/01-designing-with-model-boundaries.md) |
| 第 2 章 | [Context、检索与信息压缩](model/02-context-retrieval-compression.md) |
| 第 3 章 | [模型输出的约束与验证](model/03-uncertainty-and-validation.md) |
| 第 4 章 | [手记 · 当答案越来越便宜，什么值得我们追问？](model/04-when-answers-get-cheaper.md) |

### 第二部 · Agent 系统与平台（第 5–9 章）

| 章节 | 文章 |
| --- | --- |
| 第 5 章 | [组织记忆：从记录到选择](platform/01-memory-system.md) |
| 第 6 章 | [Context、人格与工具如何分层](platform/02-context-persona-tools.md) |
| 第 7 章 | [Agent 可靠性：不重、不漏、不静默](platform/03-agent-reliability.md) |
| 第 8 章 | [权限、安全与人机交接](platform/04-permissions-and-handoffs.md) |
| 第 9 章 | [延迟、成本与可观测性](platform/05-latency-cost-observability.md) |

### 第三部 · 产品与应用（第 10–15 章）

| 章节 | 文章 |
| --- | --- |
| 第 10 章 | [关系型 AI：从用户模型到有效触发](applications/01-relationship-ai.md) |
| 第 11 章 | [团队 AI：从 Bot 到团队成员](applications/02-team-ai.md) |
| 第 12 章 | [小团队内部 AI 工具的采纳度量](applications/03-adoption-metrics.md) |
| 第 13 章 | [内容产品的编辑抽象：给用户语义模型，而不是代码](applications/04-semantic-content-editor.md) |
| 第 14 章 | [简洁的 AI 工作台：让用户交代任务，尽快获得结果](applications/05-task-delegation-and-first-use.md) |
| 第 15 章 | [把返工变成规则](applications/06-ai-setup.md) |

### 工具箱（5 篇）

| 内容 |
| --- |
| [记忆筛选器 Prompt 模板](toolkit/01-memory-filter.md) |
| [第三方集成接入自检 Prompt](toolkit/02-integration-checklist.md) |
| [文件驱动的复杂任务工作流](toolkit/03-file-driven-workflow.md) |
| [视觉偏好盲测协议与 VLM 有序偏好抽取 Prompt](toolkit/04-visual-evaluation.md) |
| [先看原型，再开发：按改动选择协作方式](toolkit/05-prototype-before-development.md) |

### 案例库（2 篇）

| 内容 |
| --- |
| [案例：半公开团队大屏](cases/01-ambient-team-display.md) |
| [案例：增量镜像是持续对账](cases/02-incremental-mirroring.md) |

<!-- CONTENTS:END -->

## 更新原则

1. 先记录真实实践，再抽象方法；一次事故默认只进入案例库。
2. 能改变读者下一次决策、且跨场景成立的判断，才进入正文。
3. 平台参数、固定阈值和单次经验必须标明适用条件，不写成普遍定律。
4. Prompt 和 Checklist 作为工具维护，不为了凑章节单独成篇。
5. 所有内容都可以被后续证据推翻、合并、降级或删除。

## License

MIT。第 15 章《把返工变成规则》单独采用 [CC BY-NC 4.0](https://creativecommons.org/licenses/by-nc/4.0/)，限非商业使用。
