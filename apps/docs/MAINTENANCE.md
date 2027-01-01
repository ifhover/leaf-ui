# 文档站维护说明

本文件由 [AGENTS.md](AGENTS.md) 引用。内容与页面结构遵循 [使用文档编写规范](DOCUMENT-WRITING.md)，示例展示与源码遵循 [示例编写规则](EXAMPLE-WRITING.md)，版本开发与发布遵循 [仓库流程](../../DEVELOPMENT-WORKFLOW.md)；本文件只维护站点实现与生成流程。

## 运行与构建

使用 Node.js 22.22.2+ / 24.15.0+ 的受支持 LTS，或 Node.js 26；pnpm 固定为 11.10.0。在仓库根目录运行：

```bash
pnpm install
pnpm dev
pnpm build:docs
pnpm build:docs:mobile
pnpm build:site
pnpm preview
```

开发和预览地址为 `http://127.0.0.1:3000`（移动端为 `http://127.0.0.1:3001`）。Rspress 和 TypeScript 直接引用 `packages/react/src`，组件与 SCSS 修改会热更新。桌面端单独构建产物位于 `apps/docs/doc_build`，`pnpm build:site` 将桌面端与移动端（`/mobile/`）合并输出到 `apps/docs/site_build`。

`LEAF_DOCS_BASE` 配置部署路径，默认 `/`。自定义站内链接用 `withBase` 并指向真实 `.html`，验证直接访问和刷新。

## 内容、导航与主题

`docs/guide`、`docs/components`、`docs/api` 面向使用者，英文镜像在 `docs/en`。首页、主题编辑器与预览容器在 `src/components`，示例在 `src/examples`，Rspress 主题在 `theme`。维护说明不得放到 `docs/`。

导航在 `rspress.config.ts`，中英文指南和组件侧边栏使用各自路径键。组件名称使用实际导入名称，中文副标题写在 `tag` 中。新增组件同步 `src/components/component-catalog.ts`、`scripts/component-metadata.mjs` 和 `src/components/component-previews.tsx` 的总览预览。图标使用 `lucide-react` 具名导入，避免手绘运行时图标集合。

顶部 API 导航使用独立 `/api/`、`/en/api/` 侧边栏。ConfigProvider 页面遵循[组件页固定结构](DOCUMENT-WRITING.md#组件页固定结构)，配置、主题与关联类型的 API 集中放在 API 区域。完整 `LeafComponentDefaults`、`LeafThemeTokens` 分别放在 `api/component-defaults`、`api/theme-tokens`，通过链接查询。默认参数示例要直观展示占位文本等变化，并说明配置键的命名规则与实例覆盖。使用建议只保留简短、常见的注意事项。

文档顶栏通栏展示，阅读区的侧栏、正文和本页目录在同一个居中容器中排布。宽屏下整体最大宽度为 1280px，三栏布局的正文最大宽度为 800px。视口宽度低于 1280px 时目录由 Rspress 菜单打开，768px 及以下侧栏也收起。组件总览和详情页沿用同一版心，首页保留独立展示布局。同步 API 表格时保留所在标题层级。

阅读样式集中在 `theme/index.scss`，字体由 `@fontsource-variable/inter` 本地加载，中文使用系统字体回退。组件页标题通过主题的 MDX 标题组件区分组件名与中文副标题，沿用 Rspress 的标题锚点。小叶片标记组件名和当前菜单项。代码区使用中性灰背景，亮暗两套 Shiki 颜色变量定义在 `theme/index.scss`，示例控件由 ConfigProvider 管理主题色。

顶部导航在 `src/components/docs-nav.tsx` 与 `.scss`，通过主题的 `Nav` 出口接入。桌面左侧放品牌，分区入口居中，右侧放全站搜索、主题色、语言、外观切换与 GitHub。首页、指南、组件、API 和更新记录读取 Rspress 中英文导航配置，通过 `Link` 直达对应页面，末尾追加移动端文档外链。当前分区以 `aria-current` 标记。窄屏下语言和搜索收为图标。低于 1024px 时分区、语言与主题色可从 Leaf UI Drawer 访问。页面导航、Escape、遮罩点击和切回桌面布局均关闭抽屉。切换语言保留当前页面、查询参数和锚点。顶栏高度通过 `--rp-nav-height` 同步侧栏和正文偏移。站内切页使用 180ms 的透明度过渡，浏览器历史跳转和缺少视图过渡支持时使用淡入，系统开启减少动态效果时直接显示内容。

侧栏由 `docs-sidebar.tsx` 复用 Rspress `SidebarList`，分组标题在独立滚动列表内吸顶。组件侧栏的筛选框位于列表之外，支持中英文名称和忽略大小写的匹配。过滤时展开匹配分组，清空后恢复原来的折叠状态。组件总览有独立的目录筛选框。

组件总览直接用 Leaf UI 组件展示静态示例，首组随 HTML 输出，其他预览靠近视口时才挂载。标题链接覆盖整块预览，呈现用的控件跳过键盘导航。浮层在卡片内复用组件的面板结构和样式，避免在总览打开会锁定滚动、接管焦点或监听全局按键的弹层。示例文案随站点语言切换，媒体路径使用 `withBase`。

正文规则排除 `.rp-not-doc`。站点排版与组件 token 分开，不能覆盖预览或首页中组件的默认圆角、阴影、内边距与状态。搜索和主题按钮使用 Leaf UI Button；外观切换保留 Rspress ThemeContext、存储和键盘操作。

## 主题配置与颜色页面

`DocsThemeProvider` 通过外层 ConfigProvider 同步站点和示例主题色。`ThemeColorSwitcher` 使用 ColorPicker，配色存储在 `leaf-ui-docs-primary-color`，支持刷新、语言切换与同源标签页同步；静态 HTML 和初次渲染使用默认值，挂载后恢复存储。存储不可用时仍可切换。Rspress 搜索 portal 只同步根元素的站点强调色，组件色板由 ConfigProvider 生成；局部主题保持独立。

首页、认识 Leaf UI 和快速开始共用 `PackageInstall`。包管理器偏好存储在 `leaf-ui-docs-package-manager`，支持刷新、页面与语言切换、同页实例和同源标签页同步；存储不可用时仍可切换。品牌图标使用 `data-no-zoom` 排除文档图片放大。Rspress 的 `mediumZoom` 选择器排除文件列表和查看器内的图片，由组件统一处理预览和切图。指南的四种命令保留在 MDX 子内容中，Markdown 导出完整输出这些命令。

配色入口和主题编辑器共用 `src/components/theme-colors.ts`：默认蓝 `#007aff`、自适应黑白单色 `'neutral'`、橙色 `#ff6900`、森绿 `#1e964f`、红色 `#cf0b2d`。颜色选择、存储与实心主色背景保留原色或 `'neutral'` 关键字；输入色不会被改写。主题指南示例使用 `src/examples/theming/presets.tsx` 中的完整主题定义，包含默认、插画、Windows XP、Material（MUI 风格）与拟物；这些示例只用于说明主题 token 的接入方式，介绍文字不把它们描述为可随意切换风格的卖点，也不再新增装饰性预设（是否保留现有预设待用户决定）。中英文示例包含全部生成逻辑，组件包不内置风格预设。首页不展示主题定制模块。默认风格没有额外主题 token，省略默认密度和动效。自定义风格只写差异；基础表面继续由库生成，染色背景和统一描边使用 color-mix，阴影复用全局描边色。自动派生的语义色与状态不在示例重复配置，前景与实底角色遵守颜色规范。Windows XP 的斜面与渐变、Material 的层次阴影、拟物的双向光照与按下内凹由普通主题 token 表达；组件级差异只涉及 Card 标题渐变、Button 阴影反馈。XP / Material 字体使用本地字体与系统回退，不额外加载第三方资源。主题编辑器将 HEX / RGB / HSL 归一为 HEX。

颜色定义、派生、变量准入和生成物同步统一遵守 [颜色系统规范](../../COLOR-SYSTEM.md)，本文件只维护站点实现和使用者页面范围，不重复算法。存储事件与 Rspress 外观状态转为 JS ConfigProvider 配置；它们不是监听 DOM 颜色后重新派生。

颜色页只展示五组语义色带（每组基色与 7 档派生色）、中性色 9 档色阶，以及通过 ConfigProvider 配置六组基色与白字 / 黑字的可运行示例。不再展示用途映射、场景矩阵或高级参考。中性色基色可通过 neutralColor 修改。实底前景规则见 [颜色系统：角色映射与选阶](../../COLOR-SYSTEM.md#角色映射与选阶)；颜色生成不监听 DOM，不在 hydration 后解析数值，更新统一来自 JS 配置。

组件和站点主题使用 SCSS，由 `pluginSass` 编译。Tailwind 4 入口 `theme/tailwind.css` 只服务现有站点界面，不是组件示例的前置依赖；PostCSS 接入 `@tailwindcss/postcss`，扫描 `src`、`docs`、`theme`，不加载 Preflight，不使用全局 `!important`。组件行内布局通过公共参数调整。不要把 Tailwind 依赖加入组件包。

## 示例容器

默认白底 Card 示例通过 `ComponentExample previewSurface="muted"` 将整个预览区设为浅灰底。ComponentExample 上方预览始终挂载，下方源码在构建时高亮，行号由 Rspress 的 `lineNumbers` 显示。复制、换行、展开都读取同一份 MDX 源码。宽度配置和内容范围见 [示例规则](EXAMPLE-WRITING.md)。

每个示例在预览区下方直接展示源码。容器按源码的实际渲染高度判断是否折叠，切换换行或调整窗口宽度时重新判断。短代码完整显示，长代码末尾渐隐，点击「展开代码」可随页面阅读完整源码。收起按钮吸附在底部，收起时若已滚过源码开头，页面会回到该处。折叠时也可换行和复制完整源码。实现位于 `src/components/component-example.tsx` 与 `.scss`。

## API 与 AI 文档

```bash
node apps/docs/scripts/sync-component-api.mjs
pnpm test:docs
pnpm test:skills
```

API 生成器从公共 TypeScript 导出更新中英文表格，保留人工说明与默认值；简单联合类型展开，公开数据类型链接到详情。可用 `--page=components/flex` 限定页面，用 `--from-ref=<git-ref>` 恢复历史说明。元数据与 AI 导出共用 `component-metadata.mjs`。

公开 `FooProps` 的内置默认值位于私有 `FooControlProps` 实现时，生成器按此命名约定回退读取；公共 API 的类型仍取自 `FooProps`，不得把内部控件的额外外观或状态加入公开表格。

两份全局配置参考也由 API 生成器同步，可分别使用 `--page=api/component-defaults`、`--page=api/theme-tokens`。没有独立默认值的参考表使用三列表头（属性、类型、说明），同步时保持三列。`documentationPage` 决定类型的唯一参考位置；AI 导出包含 `/api/` 页面及其当前发布标识。

`LeafComponentTokens`、`LeafThemeStyle` 的完整参考放在 `api/theme-tokens`，共享浮层参数 `PopupOptions` 放在 `api/popup-options`。定制主题指南按基础配置、深色模式、局部主题、密度与进阶覆盖递进，只链接完整参数。组件侧栏先放组件总览与使用图标；ConfigProvider 放在通用分组首项，中文副标题保留“全局配置”，最右侧另放蓝色“配置”标签（英文为“Config”），沿用指南 SSR 标签的原生样式。中文 `tag` 使用 Rspress 支持的逗号分隔多标签，第一项显示为副标题，最后一项保留标签样式。使用图标文档位于 `components/icons`，与总览同组。

翻译资源参考位于 `api/translations`，ConfigProvider 页面保留简短说明与 JSON 示例。内置 JSON、Schema 和类型由组件包维护；`sync-locales.mjs` 在开发和构建前复制到忽略跟踪的 `docs/public/locales/`，AI 导出同时复制一份到构建产物 `locales/`。JSON 下载使用 `<a href={withBase('/locales/en-US.json')} download>`，避免 Markdown 链接被 Rspress 转换成不存在的 `.json.html` 页面。

组件页的 API 参数表由 `scripts/api-type-display.mjs` 标记，和 `/api/` 下的目录与参考表一起通过 `src/components/docs-table.tsx` 渲染为 Leaf UI `Table`。表格开启 `bordered`、关闭分页，宽度铺满正文。说明列最小宽度为 240px，窄屏由表格内部横向滚动。Markdown 和 AI 导出沿用原始表格结构。

API 表格里的属性名和默认值沿用单元格的文字样式。rehype 插件将“类型 / Type”列的表达式合并为一段行内代码，使用浅底、常规字重和示例代码的语法配色，类型链接使用站点主题色。字段较多的高级 API 可使用 `leaf-api-details` 折叠表格，标题和类型锚点仍放在折叠容器外，主组件的常用参数表保持展开。

Rspress 的 `llms: true` 输出页面 Markdown，`export-ai-docs.mjs` 输出 `api/index.json` 并写入准确包版本、提交和浏览器地址。站点根目录提供 `llm.txt` / `llms.txt`；右侧 Markdown 链接指向当前最新构建。移动端站点的独立导出脚本 `apps/docs-mobile/scripts/export-mobile-ai-docs.mjs` 同理导出 `/mobile/api/index.json` 与 `/mobile/llms.txt`。独立 Skill 维护见 [skills/README.md](../../skills/README.md)。

`guide/design-standards` 的中英文原文同时用于界面设计指南和 Skill 查询（`--guide design-standards`）。组合示例仍引用真实 TSX，由现有示例导出链路展开，不维护额外的 AI 摘要或 Skill 内置标尺。新增 / 修改标尺的内容边界见[编写规范](DOCUMENT-WRITING.md#页面组织)。

## 结构化组件文档

编写契约只维护在[使用文档编写规范](DOCUMENT-WRITING.md#组件页固定结构)。所有具有独立 API 的组件页声明 `leafDoc`；目录、图标接入指南与 Empty 兼容迁移页使用该规范明确的例外，不以遗漏元信息绕过检查。

`scripts/component-document.mjs` 使用 MDX / GFM AST 识别元信息、区域、标题和表格，按源码位置保留正文，复用 `example-source.mjs` 提取同源示例。`remarkComponentDocument` 在站点编译时校验结构并注入示例标题；API 同步脚本对结构化页面使用相同的 AST 边界保证主 API 在前，并在写回前校验。

`pnpm build:docs` 在网站构建后运行 `scripts/export-component-docs.mjs`，生成 `doc_build/ai/v1/index.json`、按语言和组件拆分的 `detail.json` 与独立示例 JSON。详情保留完整基础用法和 API，只列出普通示例的身份和名称；独立示例保留完整区块。索引和 JSON 均为生成文件，禁止手改。每份产物标记包版本、文档来源及 `sourceKind`；未提供发布提交时明确为 `workspace`，不声称是已发布快照。

导出层按原页面 URL 和 `LEAF_DOCS_BASE` 解析站内 Markdown 链接，保留语言、查询参数和锚点，将文档路由转换为真实 `.html` 地址；资源链接保留其扩展。只改写链接目的地址，不改写正文或代码，原始抽取结果仍用于网页源码一致性检查。

单独导出可运行 `node apps/docs/scripts/export-component-docs.mjs --output .quality/doc-structure-rollout/export`。解析、覆盖和导出测试纳入 `pnpm test:docs`；页面效果与按需排障遵循 [质量规则](../../packages/react/QUALITY.md#当前验收规则)，不依赖全量文档浏览器测试。unified / remark 依赖均为 MIT，仅作为文档构建开发依赖，不进入组件运行产物。

## 正式站点与合并部署

正式地址为 `https://ifhover.github.io/leaf-ui/`（移动端同域挂载在 `/leaf-ui/mobile/`）。`.github/workflows/pages.yml` 通过 GitHub Actions 运行 `pnpm build:site` 并部署 `apps/docs/site_build`，使用 `LEAF_DOCS_BASE=/leaf-ui/`（自动推导 `LEAF_MOBILE_DOCS_BASE=/leaf-ui/mobile/`）。不提交静态产物和缓存。

`pnpm build:site` 从当前提交依次构建桌面端 `@leaf-ui/docs` 与移动端 `@leaf-ui/docs-mobile`，去除多版本归档目录，仅发布当前最新版本站点；站点页面不再展示历史版本切换器，双端 AI Skill 默认均直接查询最新在线文档。

组件版本来自 `packages/react/package.json`（移动端来自 `packages/mobile/package.json`）；桌面端更新记录同步中英文，标题由 `pnpm check:release` 校验。未发布记录放在在线 `docs` 之外。Pages 仅在 npm 发布工作流成功后或手动触发时部署，不响应普通 `main` 推送；`workflow_run` 触发时由 [轻量发布核验](../../packages/react/RELEASING.md#发布完成) 检查 npm、标签、默认根站点与 AI 文档，不能把 HTTP 可达性当作视觉验收。

## 开发预览

开发预览的分支、地址、版本标记、记录与清理要求统一见 [开发流程](../../DEVELOPMENT-WORKFLOW.md#开发版在线文档)，不在此维护第二份发布规则。

当前 Pages 与 `pnpm build:site` 没有自动开发预览部署/清理；配置 base 之外还需独立部署步骤。记录 URL、分支、提交、部署位置和清理方式。合并或放弃后删除预览、资源、入口与活动清单，保留清理证据；正式站点只保留当前最新文档。
