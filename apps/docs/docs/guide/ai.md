# AI 与 Skills

安装 Leaf UI skill，让 AI 在编写组件时按需查阅最新发布的 API、类型与示例。

## 安装

在使用 Leaf UI 的项目目录执行：

```bash
# 桌面端组件库（@ifhover/leaf-ui）
npx skills add ifhover/leaf-ui --skill leaf-ui

# 移动端组件库（@ifhover/leaf-ui-mobile）
npx skills add ifhover/leaf-ui --skill leaf-ui-mobile
```

按照提示选择你的 AI 编程工具。支持 Codex、Claude Code、Cursor 等兼容 Agent Skills 的工具。默认安装到当前项目，可与团队一起维护。

也可以直接指定工具：

```bash
# Codex
npx skills add ifhover/leaf-ui --skill leaf-ui --agent codex

# Claude Code
npx skills add ifhover/leaf-ui --skill leaf-ui --agent claude-code

# Cursor
npx skills add ifhover/leaf-ui --skill leaf-ui --agent cursor
```

希望所有项目共用时添加 `--global`。skill 安装后，在新会话或下一轮对话中使用。

## 使用

在项目中安装 `@ifhover/leaf-ui` 或 `@ifhover/leaf-ui-mobile` 后，直接描述要完成的界面，例如：

> 使用 leaf-ui skill 为这个项目编写登录表单，支持密码输入、校验反馈和提交状态。

或针对移动端 H5 页面：

> 使用 leaf-ui-mobile skill 搭建包含底部操作栏、图片上传与日期选择的反馈页。

skill 默认直接查询文档站点最新发布版本的最新文档，不再区分或按历史版本号切换。在 monorepo 中，如项目中同时安装了组件包，也可通过 `--project` 指定应用目录供读取本地类型声明参考。

新建桌面端页面或大幅调整布局时，`leaf-ui` skill 会先查询[界面设计与组合](/guide/design-standards)，沿用当前库的字号、字重、间距、密度与颜色角色，再按需查询组件。默认数值是参考，页面继续继承用户的主题配置；局部 API 或行为修复不必加载整份指南。

桌面端组件查询默认只返回原简介、完整基础用法、API 和示例名称列表；需要进阶用法时再按序号、ID 或名称查询完整示例，一次可以选择多个。查询工具运行于 Node.js，不需要 Python，也不在本机编译文档。

## 更新与移除

```bash
npx skills update leaf-ui
npx skills update leaf-ui-mobile
npx skills remove leaf-ui
npx skills remove leaf-ui-mobile
```

更新 skill 不会升级项目中的 Leaf UI 依赖，组件包版本仍由项目 `package.json` 决定。

## AI 文档入口

文档站点已移除历史多版本归档，根目录即指向当前最新版本：

- 桌面端入口：`llm.txt`、`llms.txt` 与 `api/index.json`，组件页面均提供 Markdown 链接；
- 移动端入口：位于 `/mobile/` 子路径下的 `llm.txt`、`llms.txt` 与 `api/index.json`。

skill 源码与查询工具见 [GitHub](https://github.com/ifhover/leaf-ui/tree/main/skills)。
