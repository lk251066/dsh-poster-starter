# DSH Poster Starter

[![CI](https://github.com/lk251066/dsh-poster-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/lk251066/dsh-poster-starter/actions/workflows/ci.yml) · [MIT](LICENSE) · [设计 Skill](skills/poster-layout/SKILL.md) · [示例](examples/brief.json)

A small DeepSeek Harness plugin for bilingual poster planning. It registers one bundled skill, `poster-layout`. The plugin reads its own Markdown and adds no network client or runtime dependencies.

## 先试一张活动海报

假设你要办一场周末维修活动。让模型先整理哪些文字必须保留、画面从哪里开始读、主体放在哪、还缺哪些资料。这里提供排版指导和校对流程。自动出图、分层 PSD、印刷输出和订单系统均不包含在内。

> 请使用 poster-layout 为「周末修理铺」规划一张 4:5 手机海报。必须保留「周六 14:00」「社区工坊」「带上你的旧台灯」。主图未提供。请给出文字层级、构图、素材清单和发布前待确认项。

预期会列出标题、时间地点和行动提示，标注照片缺失，提示确认日期及具体地址。不要让模型编造二维码或主办方。

## Offline preview · 离线试用

在仓库根目录使用 Node.js 24。三个案例都用虚构信息，包含原始需求和预写的排版方案。演示不调用模型。

~~~sh
node demo.mjs event
node demo.mjs banner
node demo.mjs long
~~~

| 样例 | 阅读顺序 | 待确认 |
| --- | --- | --- |
| [手机活动海报](examples/brief.plan.json) · [原文](examples/brief.json) | 标题、时间地点、行动提示 | 日期、地址、照片授权 |
| [双语横幅](examples/banner.plan.json) · [原文](examples/banner.json) | 双语标题、两种时间、地点、入场方式 | 放映授权、雨天安排 |
| [长图](examples/long.plan.json) · [原文](examples/long.json) | 集合信息、日程、步行提示、报名要求 | 集合点地址、二维码及落地页 |

### 原文校对

把已确认的文字按阅读顺序放入 `copy`，未决事项放入 `pending`。方案的 `layout` 每行包含原文 `text`、位置 `region`、相对标题的字号比例 `scale` 和对齐方式 `align`。未决事项单独写入方案的 `pending`。没有待确认项时显式填写 `[]`。字段结构见上面的样例。

~~~sh
node skills/poster-layout/scripts/check-copy.mjs examples/banner.json examples/banner.plan.json
~~~

校对器逐行比较原文，空格、大小写、数字、标点和顺序都要一致。示例返回 `rows=6 errors=0 pending=2`。末尾加 `--no-pending` 后，有未决项的示例将以状态码 1 结束。请确认事情确已解决，再同步更新需求和方案。未列入需求的事实、翻译质量、最终画面和二维码仍需人工核对。

**English** · Run `node demo.mjs` for the full skill, a fictional brief and the prewritten plan. The checker compares approved strings in order and reports unresolved items. Exit 0 means the requested checks passed, 1 means a mismatch or a failed `--no-pending` check, and 2 means invalid input. It neither calls a model nor inspects pixels.

## Install in DSH · 安装插件

Use a new profile and a checkout of this repository. The commands below use DSH 0.3.0-rc.4. Keep the archive in place for future profile installs. Configure your own model in DSH separately. Only use sample data until you have checked the host and model provider settings.

~~~sh
npm pack
npx -y @deepseek-ai/dsh@0.3.0-rc.4 plugin --profile poster-demo add ./dsh-poster-starter-0.2.0.tgz
npx -y @deepseek-ai/dsh@0.3.0-rc.4 --profile poster-demo --dump-config
~~~

Look for `dsh-poster-starter` in the merged profile. The [profile patch](cordis.patch.yml) only inserts this plugin. It leaves approval settings, storage, credentials and other plugins alone. Use the skill by name in a skill-enabled client or read its Markdown directly. The host may send prompts to your configured model.

## 开发和验证

~~~sh
npm ci --ignore-scripts
npm test
~~~

The tests use the DSH skill registry and Cordis, verify discovery and loading, and exercise cancellation. See [contributing](CONTRIBUTING.md) and [private reporting](SECURITY.md).
