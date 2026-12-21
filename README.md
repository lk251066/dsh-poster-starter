# DSH Poster Starter

[![CI](https://github.com/lk251066/dsh-poster-starter/actions/workflows/ci.yml/badge.svg)](https://github.com/lk251066/dsh-poster-starter/actions/workflows/ci.yml) · [MIT](LICENSE) · [设计 Skill](skills/poster-layout/SKILL.md) · [示例](examples/brief.json)

A small DeepSeek Harness plugin for bilingual poster planning. It registers one bundled skill, `poster-layout`. The plugin reads its own Markdown and adds no network client or runtime dependencies.

## 先试一张活动海报

假设你要办一场周末维修活动。让模型先整理哪些文字必须保留、画面从哪里开始读、主体放在哪、还缺哪些资料。这里提供排版指导和校对流程。自动出图、分层 PSD、印刷输出和订单系统均不包含在内。

> 请使用 poster-layout 为「周末修理铺」规划一张 4:5 手机海报。必须保留「周六 14:00」「社区工坊」「带上你的旧台灯」。主图未提供。请给出文字层级、构图、素材清单和发布前待确认项。

预期会列出标题、时间地点和行动提示，标注照片缺失，提示确认日期及具体地址。不要让模型编造二维码或主办方。

## Offline preview · 离线试用

Use Node.js 24 in the repository root. The demo prints the instructions and a fictional brief. It does not call a model or render an image.

~~~sh
node demo.mjs
~~~

## Install in DSH · 安装插件

Use a new profile and a checkout of this repository. The commands below use DSH 0.3.0-rc.4. Keep the archive in place for future profile installs. Configure your own model in DSH separately. Only use sample data until you have checked the host and model provider settings.

~~~sh
npm pack
npx -y @deepseek-ai/dsh@0.3.0-rc.4 plugin --profile poster-demo add ./dsh-poster-starter-0.1.0.tgz
npx -y @deepseek-ai/dsh@0.3.0-rc.4 --profile poster-demo --dump-config
~~~

Look for `dsh-poster-starter` in the merged profile. The [profile patch](cordis.patch.yml) only inserts this plugin. It leaves approval settings, storage, credentials and other plugins alone. Use the skill by name in a skill-enabled client or read its Markdown directly. The host may send prompts to your configured model.

## 开发和验证

~~~sh
npm ci --ignore-scripts
npm test
~~~

The tests use the DSH skill registry and Cordis, verify discovery and loading, and exercise cancellation. See [contributing](CONTRIBUTING.md) and [private reporting](SECURITY.md).
