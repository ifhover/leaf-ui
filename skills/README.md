# Leaf UI Skills 维护与发布

本目录维护可分发的 Agent Skills，包含简短使用指令、Codex 展示配置和无需第三方依赖的 Node.js 查询工具。完整组件手册保留在在线文档站中，不打包进 Skill。

- `leaf-ui/`：桌面端组件库 `@ifhover/leaf-ui`（含历史 `@sudden3/leaf-ui` 兼容导出引用）
- `leaf-ui-mobile/`：移动端组件库 `@ifhover/leaf-ui-mobile`

用户安装：

```bash
npx skills add ifhover/leaf-ui --skill leaf-ui
npx skills add ifhover/leaf-ui --skill leaf-ui-mobile
```

## 发布

Skills 通过本公开 GitHub 仓库分发，独立于 npm 组件包版本。修改时更新对应 `SKILL.md` 的 `metadata.version`，运行 `pnpm test:skills`、Skill frontmatter 校验与站点检查。推送 `main` 并确认文档部署完成后，验证仓库发现：

```bash
npx skills add ifhover/leaf-ui --list
```

可创建 `leaf-ui-skill-vX.Y.Z` 标签固定发行快照。不要因为 Skill 更新而给组件包升版，也不要将完整文档复制到此目录。

## 查询契约

1. **默认查询最新版**：两个 Skill 均直接读取文档站点根目录的最新文档（桌面端 `https://ifhover.github.io/leaf-ui/`、移动端 `https://ifhover.github.io/leaf-ui/mobile/`），不再拼接 `/v/<exact-version>/`，也不要求本地应用必须先安装组件包；传入 `--project` 时会尝试解析本地已安装的包版本和类型声明路径作为辅助参考。
2. **桌面端 `leaf-ui`**：新建页面或大幅调整布局时先查询 `--guide design-standards`；组件查询读取 `api/index.json` 与 `ai/v1/index.json` / `detail.json`，默认返回原简介、完整基础用法、完整 API 和示例索引，并通过重复 `--examples`（1-based 序号、稳定 ID 或完整标题）精选完整示例，保留顺序与去重；当 `ai/v1` 明确返回 `404` 时回退整页 Markdown，不支持 `--examples`。
3. **移动端 `leaf-ui-mobile`**：采用渐进式信息披露结构，`SKILL.md` 与随包分发的 `references/design-guidelines.md`、`references/patterns.md` 提供移动端表面分层、防折行排版、安全区与滚动隔离等设计规范和页面骨架；具体组件 API 与模板源码通过 `api/index.json` 按准确导出名（`--api`）、指南（`--guide design-standards|getting-started|theming|intro`）或业务模板（`--template settings|feed|filter-list|profile|booking|feedback`）按需获取，支持 `--list` 查看导出与目录清单。
4. **安全与约束**：两个脚本均仅使用 Node 内置模块，强制 HTTPS（本地测试允许 localhost HTTP）、禁止 URL 凭证/查询/片段、禁止路径逃逸、fetch 禁用重定向（`redirect: 'error'`）、单次响应字节上限 `1 MiB` 并立即取消超限响应流；校验返回元数据 `schemaVersion`、`package`、`sourceCommit` 一致性，异常时直接报错，不抓取全站 `llms-full.txt`。

测试与 Skill 无关的维护文件放在 `skills/tests`，避免安装到用户工具中。
