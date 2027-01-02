---
sidebar: placeholder
footer: false
---

# 更新记录

记录每个 npm 版本的新增功能、体验改进与问题修复。

## 0.32.0 - 2027-01-02

### 外观改进

- 输入框、选择器、日期与时间选择器、验证码输入格和上传入口恢复默认细边框，移除静止阴影。边框比原描边款略深，浅色和深色主题下都更容易辨认。
- `muted` 继续使用浅灰底。输入和选择字段聚焦或展开时显示焦点提示，错误和警告使用对应的语义色。

### 迁移说明

- 字段外观移除了 `shadow` 选项。请从组件实例和 ConfigProvider 的组件默认配置中删除 `variant="shadow"`，或改用 `variant="outline"`。InputNumber 对应的属性为 `fieldVariant`。
- 如需自定义字段阴影，可在 `theme.components` 中设置对应组件的 `shadow`。

## 0.31.0 - 2027-01-01

### 外观改进

- 白底输入框和卡片在白色、浅灰色背景上都使用轻阴影。DataCard、卡片式 Table 和带框的 Collapse 也使用这套阴影。
- 浅灰底卡片和表单控件通过底色区分层次，默认无阴影。禁用后切换到浅灰底的字段也会收起阴影。键盘聚焦和校验提示仍清晰可见。

### 迁移说明

- 输入、选择、日期时间、验证码和上传控件的默认外观从 `outline` 改为 `shadow`。要沿用原来的描边，在组件实例或 ConfigProvider 的对应组件配置中指定 `variant="outline"`，InputNumber 使用 `fieldVariant="outline"`。
- Card 移除了 `variant="outline"`、`bordered` 和 `shadow`。请从组件实例和 ConfigProvider 的 `components.Card` 默认配置中删除这些设置。默认 `plain` 使用带轻阴影的内容面，`variant="muted"` 使用无阴影的浅灰底。

## 0.30.0 - 2027-01-01

### 新增与改进

- **DataCard 数据卡片**。在指标旁展示变化百分比或趋势图。传入有效数值 `change` 时优先显示百分比。可从包根或 `@ifhover/leaf-ui/data-card` 导入。标题说明、数值说明和右上角内容的颜色由 `theme.components.DataCard.mutedColor` 控制。
- **表单外观**。Input、Select、Upload 等控件支持 `variant="muted"` 灰底外观。InputNumber 使用 `fieldVariant="muted"`。
- **图片重试与上传队列**。Avatar、AvatarUpload 和 FileList 切回曾经加载失败的图片地址时会重新加载。Upload 在受控列表移除排队文件或取消正在上传的文件后，会继续上传后续文件。重置表单后可以立即选择新文件，无需等待上一批文件校验结束。
- **文件与上传**。FileList 和 Upload 的文件条目会根据所在容器切换底色。类型、大小和失败原因随文件显示，上传进度用粒子背景和百分比展示。Upload 增删文件时平滑调整高度，AvatarUpload 随进度逐步显现图片。自定义请求可通过 `onProgress` 上报进度。
- **头像和表格**。Avatar 支持角标和圆角设置，AvatarGroup 新增交错彩框。Table 增加卡片外观，描边表格使用圆角外框。表头分隔线可用 `theme.components.Table.borderColor` 调色或用 `headerSplit={false}` 隐藏。
- **按钮与选择控件**。默认描边按钮悬停时阴影淡出，边框沿用静止色。按下时底色和边框更浅。按钮组的悬停底色同步减淡，`ghost` 使用中性灰底和正文色。Select、Cascader 和 TreeSelect 的选中行使用浅灰底。Cascader 展开下级时保持列宽，空间有限时可横向滚动。
- **输入与动效**。修复 Select 和 TreeSelect 单行多选框清空后的文字缩进。InputOTP 悬停时保持各格底色。共享动效按快速、常规和空间变化分档，可用 `theme.tokens.motionDuration` 和 `motionEasing` 调整时长和缓动。
- 文档站更新了组件总览、示例和首页交互，新增可点击投喂的鱼群背景。

### 迁移说明

- **移除五个组件**。清理 Splitter、Descriptions、LoadingBar、LoadingBarProvider、useLoadingBar、Transfer 和 Rate 的导入、类型、区域默认配置和语言资源键，以及 `/splitter`、`/descriptions`、`/loading-bar`、`/transfer`、`/rate` 与对应的 `/style.css` 导入。分栏可用 CSS Grid，字段详情可用 `dl`，任务进度可用 Progress。双栏选择可用两个 CheckboxGroup 和移动按钮组合。评分可用 RadioGroup，半分和清空由应用处理。
- **Steps** 仅展示进度。请用外部按钮更新 `current`，删除实例和 ConfigProvider 中的 `onChange`、`items[].disabled`、`variant`、`progressDot` 和 `warning` 状态。横向步骤使用居中标题和等宽分段条，序号可通过 `items[].icon` 传入。纵向默认显示序号，完成后在图标右下角显示对勾。`percent` 在当前步骤下方显示进度，`skipped` 隐藏描述。
- **Card** 默认使用 `plain`。需要描边时传入 `variant="outline"` 或配置 `components={{ Card: { variant: 'outline' } }}`，也可单独指定 `bordered`。移除实例和区域默认配置中的 `selected` 及样式中的 `.leaf-card--selected`，选择操作请使用 Radio 或 Checkbox。
- **图片预览**。useImagePreview、FileList 和 Upload 共用带缩略图和切换箭头的预览。缩放、原始尺寸切换、平移、旋转、翻转、重置和对应手势已移除。需要图片变换时可用 `onPreview` 接入自有查看器。定高文件区请为信息和操作换行预留空间。自定义灰底容器可设置 `data-leaf-surface="muted"`。
- **AvatarGroup** 按方形圆角裁剪 `shape="square"` 的头像。需要圆形时设置 `shape="circle"`。图片与回退内容移入内层裁剪区，原有图片直接子元素样式请迁移到 `imageProps`。
- **Tooltip 和 LinkButton**。Tooltip 的 `enterDelay` 和 `leaveDelay` 默认为 `0`，需原有延迟时分别设为 `100`。LinkButton 主链接使用主题色，需原有对比度时将 `theme.components.LinkButton.color` 设为 `var(--leaf-color-primary-ink)`。

## 0.29.0 - 2026-12-30

### 新增与改进

- **Table 列筛选**。配置列的 `filters` 后，用户可以在表头打开筛选面板。支持多选、受控筛选、自定义匹配和服务端筛选。
- **Radio 和 Checkbox 自定义渲染**。单个选项和选项组都支持用 `render` 排列标签、说明和选择图标，也可以只用 `renderIndicator` 替换图标。悬停时选择框边框使用主题色。
- Button、ButtonGroupItem 和 LinkButton 的图标按尺寸调整为 12 / 14 / 16px。描边按钮使用中性悬停和按下反馈，ghost 按钮的背景更浅。线形 Tabs 的选中文字与计数使用主题色。
- Steps 默认以橙红色标记已完成步骤，以主题色标记当前步骤。可继续使用 `variant="neutral"` 和 `variant="primary"`。
- Scrollbar 滑块更细、更浅，悬停或拖动时加深。拖出容器后滑块仍然可见，松手后淡出。可通过 `scrollbar="always"` 或 `persistent` 常驻显示。
- 文档站调整了导航、侧栏和示例展示方式，同步更新了设计资源。

### 迁移说明

- **Radio、Checkbox 及其 Group** 移除了 `variant`、卡片网格 `columns` 以及 `ChoiceColumns` 和 `ChoiceBreakpoint` 类型。请清理组件和 ConfigProvider 默认参数中的旧配置。自定义布局时，使用 `render` 提供的 `indicator` 放置选择图标，使用 CSS 控制网格列数。
- **Menu** 移除了 `variant` 以及 `raised`、`primary` 预设。请一并移除 `components.Menu.variant`。需要定制选中样式时，给 `className` 和 `popupClassName` 传入同一个类名，在该类中设置 `--leaf-menu-selected-color`、`--leaf-menu-selected-background`、`--leaf-menu-selected-border` 和 `--leaf-menu-selected-shadow`。旧的 `--leaf-color-primary-alpha-4` 已移除。
- 默认控件高度从 36px 调整为 34px，紧凑模式为 32px。基础圆角从 10px 调整为 8px，普通卡片为 12px，对话框和抽屉为 16px。依赖固定尺寸的布局可通过 `theme.controlHeight`、`theme.borderRadius` 和组件主题配置调整。
- **Table** 普通单行高度从 55px 调整为 47px，紧凑单行为 39px。使用自定义虚拟行高估值时请同步调整。表头默认字重为 500，可通过 `headerFontWeight` 设置为 600 或 400。默认分页只有一页时自动隐藏，如需始终显示，请传入 `pagination={{ hideOnSinglePage: false }}`。Pagination 当前页使用中性底色和加粗文字。
- **Card** 默认用边框区分内容。传入 `shadow` 可恢复轻投影，显式配置的主题阴影优先，`shadow={false}` 可关闭阴影。
- **Modal 和 Confirm** 的最小顶部间距从 24px 增至 80px，底部留出 24px，最大高度减少 56px，为顶部单行 Message 留出空间。
- 品牌色文字新增 `--leaf-color-primary-ink`。LinkButton、ghost 按钮和主色状态标签使用可读文字色，链接交互色也会根据内容面调整对比度。实底继续使用主题基色。如需指定文字颜色，请使用组件主题配置。

## 0.28.1 - 2026-12-20

### 许可协议变更

- **统一更换为 `MITNC-1.0` 许可协议**：将仓库、`@ifhover/leaf-ui`（`0.28.1`）、`@ifhover/leaf-ui-mobile`（`0.4.1`）以及双端 Agent Skills（`leaf-ui` `2.0.1`、`leaf-ui-mobile` `1.2.1`）的许可协议由 MIT 更换为 `MIT + NO CLAUDE License (MITNC-1.0)`（`LicenseRef-MITNC-1.0`），并同步更新各包 `LICENSE`、`package.json` 元数据与说明文档；第三方依赖及内置字体原有许可证保持不变。

## 0.28.0 - 2026-12-17

### 新增功能

- `@ifhover/leaf-ui-mobile`（`0.4.0`）：新增按组件自动样式与独立样式入口，浏览器导入组件时按需加载基础令牌与对应组件 CSS（同时提供 `./<component>/style.css` 与 `./styles/foundation.css`，并继续保留全量 `@ifhover/leaf-ui-mobile/style.css` 兼容）。

### 改进与修复

- **大幅缩减消费端打包与 npm 发布包体积**：抽取 `Modal` 与 `Drawer` 重复编译的 `dialog-sections` 共享样式切片；将 59 份 `./<component>/style.css` 改为基于 `foundation.css` 与 `components/*.css` 的轻量 `@import` 组合文件，使 `@ifhover/leaf-ui` 解压体积缩减近一半。
- **`ConfigProvider` 命令式浮层宿主与扩展语言包按需懒加载**：`Confirm`、`Message` 与 `Notification` 宿主改为首次触发或使用对应 hook 的区域按需懒加载；`zh-TW`、`ja-JP`、`ko-KR` 语言包改为按需动态加载，显著降低仅挂载 `ConfigProvider` 的首屏 JS 与 CSS 体积。
- **文档站与开源许可完善**：文档站全局搜索改用 Leaf UI `Modal` / `Input` 实现并补充搜索模型单测；为仓库与双端组件包补齐 MIT `LICENSE` 与包元数据；更新 `@ifhover/leaf-ui-mobile` Agent Skill 至 `1.2.0` 覆盖新增移动端组件。

### 破坏性变更与迁移说明

- **转为纯 ESM 分发（移除 CommonJS）**：`@ifhover/leaf-ui`（`0.28.0`）与 `@ifhover/leaf-ui-mobile`（`0.4.0`）不再发布 `dist/cjs` 与 `exports` 中的 `require` 条件入口。在 Node 脚本或 Tailwind 配置中使用时请改用 ESM `import`（例如 `import leafPreset from '@ifhover/leaf-ui/tailwind'`）。
- **内置思源黑体改为显式可选引入**：`@ifhover/leaf-ui` 的默认基础样式、全量样式与独立组件样式不再自动引入思源黑体分片（默认优先使用系统字体栈，单组件 CSS 减少约 93 KB 与 4.29 MB 字体资源）。默认字体栈仍保留 `'Noto Sans SC Variable'` 顺序；如需离线自带思源黑体，请在应用入口显式添加 `import '@ifhover/leaf-ui/fonts.css'`。
- **非中英内置语言包 SSR 需显式传入**：`ConfigProvider` 默认同步内置 `zh-CN` 与 `en-US`；`zh-TW`、`ja-JP`、`ko-KR` 在浏览器端首次使用时自动按需加载。若在 SSR 或首帧需要零闪烁同步渲染这三种语言，请从 `@ifhover/leaf-ui/locales/<tag>.json` 导入并通过 `translations={{ [tag]: pack }}` 传入。

## 0.27.0 - 2026-12-13

### 新增功能

- `@ifhover/leaf-ui`：`Steps` 新增 `labelPlacement`（支持 `vertical` 纵向排列）、`variant`（支持 `primary` 强调样式）及 `warning`、`skipped` 步骤状态。
- `@ifhover/leaf-ui-mobile`（`0.3.0`）：新增 `Segmented`、`SpinLoading`、`Skeleton`、`Collapse`、`NoticeBar`、`Avatar`、`Checkbox`、`Steps` 8 个移动端组件。
- `@ifhover/leaf-ui-mobile`（`0.3.0`）：`Popup` 新增 `fullScreen`、`title`、`subtitle`、`header`、`footer` 与 `headerBordered`；`Button` 新增 `trailingIcon`；`Form` 新增 `bordered` 卡片分组模式；`Calendar` 新增 `subtitle`、`allowClear`、`clearText`、`onClear`、`footer` 与 `zIndex`；`ImageUploader` 新增 `accept`、`maxSize`、`maxCount` 的 `onReject` 校验回调、`onUploadError`、`hint` 与 `AbortSignal` 取消支持。

### 改进与修复

- `@ifhover/leaf-ui-mobile`（`0.3.0`）：新增统一浮层层级栈管理，自动递增 `Popup`、`Confirm`、`ImagePreview`、`Toast`、`Picker`、`DatePicker`、`ActionSheet` 的 `z-index`，支持可选 `zIndex` 属性并仅关闭顶层 `Escape` 按键触发的浮层；修复 `Button` 双图标内容区布局与 `ImageUploader` 中 `beforeUpload` 异常未被捕获的问题。

## 0.26.1 - 2026-12-10

### 改进与修复

- **整合移动端文档站与跨站导航**：在文档站同域子路径 `/mobile/` 集成 `@ifhover/leaf-ui-mobile` 文档与交互示例，并在桌面端文档顶栏补充移动端入口；移除文档站历史版本切换，统一构建并展示最新版本文档。
- **更新 AI 文档与 Agent Skills**：`@ifhover/leaf-ui` Skill 升级至 `2.0.0`（默认直查最新线上文档），同步新增 `@ifhover/leaf-ui-mobile` 移动端 Skill 与移动端 AI 文档导出。
- **完善双包发布与 CI 校验**：更新发布校验脚本以适配单版本双端文档站点，并补充移动端组件库的 CI 测试、构建及自动发布工作流。

## 0.26.0 - 2026-12-09

### 新增功能

- **`Button` 新增 `loadingMode` 加载布局模式**：新增 `ButtonLoadingMode`（`'overlay' | 'inline'`）类型与 `loadingMode` 属性；默认 `'overlay'` 居中覆盖展示加载动画并保持按钮原有宽度不变，传入 `'inline'` 可在文案前置展示加载图标并平滑过渡宽度变化（纯图标尺寸始终保持 `'overlay'`）。

### 改进与修复

- **`Modal`、`Drawer` 与 `Confirm` 动效与滚动锁定优化**：弹窗改用原地轻柔缩放与模糊对焦动效（搭配无过冲长减速曲线 `cubic-bezier(0.32, 0.72, 0, 1)`，并在减少动态效果偏好下自动退化）并细化内边距节奏；打开对话框锁定页面滚动时同步补偿滚动条宽度，防止页面宽度闪烁；关闭按钮圆角改为按外框同心圆角公式自动派生。
- **`Select` 选项浮层与多选标签细节调整**：下拉选项默认采用独立浮层选项高度 `--leaf-density-option-height`（不随选择器输入框高度拉伸）；统一多选标签紧凑尺寸、调整容器起始内边距与折行表现，使多选外观更协调紧凑。
- **文档站阅读视觉与示例展台升级**：悬浮侧栏升级为 `24px` 大圆角搭配白内边及轻微轮廓阴影并统一侧栏全局搜索胶囊；降低文档正文标题字重、收窄阅读版心与精简阅读顶栏微投影工具按钮；示例展台采用 `24px` 圆角与更高留白高度并统一纯色代码视图。

### 破坏性变更与迁移说明

- **移除 19 组低频与冗余组件及 `ResizablePanels` 别名**：移除 `Anchor` / `Affix`、`BackTop`、`Carousel`、`Empty`、`ErrorBoundary`、`FloatButton` / `FloatButtonGroup` / `FAB`、`Grid` / `Row` / `Col` / `GridBreakpoint`、`InfiniteScroll`、`InputMask`、`Layout` / `LayoutHeader` / `LayoutSider` / `LayoutContent` / `LayoutFooter`、`Masonry`、`Mentions`、`QRCode`、`ScrollArea`、`Space`、`Statistic` / `Countdown`、`Timeline`、`Tour`、`Typography` / `Text` / `Title` / `Paragraph` 以及 `ResizablePanels` 别名（含对应子路径入口、`LeafComponentDefaults` 键名与多语言分组 `backTop`、`carousel`、`errorBoundary`、`floatButton`、`infiniteScroll`、`layout`、`qrCode`、`tour`、`typography`），同步移除运行时依赖 `qrcode.react` 与 `react-imask`。请按对应方案迁移：`Space` 改用 `Flex`、`ScrollArea` 改用 `Scrollbar`、`Empty` 改用 `Result`（默认 `status="empty"`）、`ResizablePanels` 改用 `Splitter`、`Grid` / `Layout` / `Typography` 改用 `Flex` 或原生 HTML/CSS；`Rate` 与所有核心组件均保留。
- **`Select` 多选默认不换行**：`Select` 多选模式 `tagWrap` 默认值由 `true` 调整为 `false`（默认单行展示并将溢出标签折叠为 `+N`）；需要自动折行展示时请显式传入 `tagWrap`。
- **`Button` 加载态默认保持宽度**：`Button` 的 `loading` 状态默认改为居中覆盖展示并保持按钮原宽度不变（`loadingMode="overlay"`）；如需沿用原先的行内前置图标并允许按钮平滑变宽，请显式传入 `loadingMode="inline"`，或通过 `ConfigProvider` 配置 `components={{ Button: { loadingMode: 'inline' } }}`。
- **对话框关闭按钮同心圆角**：`Modal`、`Drawer` 与 `Confirm` 的关闭按钮圆角由固定 `--leaf-radius` 调整为按同心圆角公式（外框圆角减去最小边内缩与边框宽度）自动派生。

## 0.25.0 - 2026-12-07

### 新增功能

- **独立新增 `LinkButton` 组件与子路径导出**：新增独立组件 `LinkButton`（导出路径 `@ifhover/leaf-ui` 与 `@ifhover/leaf-ui/link-button`，同步提供 `./link-button/style.css`），根据 `href` 自动渲染 `<a>` 或 `<button>`，支持 `variant`（`'primary' | 'secondary'`）、`size`（`'xs' | 'sm' | 'md'`）、`underline`（`boolean | 'hover' | 'always' | 'none'`）、`external`、`icon`、`disabled` 与 `loading`。
- **独立重写 `ButtonGroup` 与新增 `ButtonGroupItem`**：独立导出 `ButtonGroup` 与 `ButtonGroupItem`（子路径 `@ifhover/leaf-ui/button-group` 及 `./button-group/style.css`）；默认连体外观（`attached={true}`）支持共享细边框与内部分隔线、单项 `selected` 以及组级受控/非受控单选与多选（`value` / `defaultValue` / `onValueChange` / `multiple`），也支持 `attached={false}` 独立间距及 `solid` / `danger` / `ghost` 按钮变体拼接模式。
- **`Button` 新增 `ghost` 变体与 `xs` / `icon-xs` 尺寸**：`Button` 新增浅主色背景的 `variant="ghost"`；按钮族（`Button`、`ButtonGroup` / `ButtonGroupItem`、`LinkButton`）新增紧凑尺寸 `size="xs"` 与纯图标 `size="icon-xs"`（`24px` 高）；同步新增危险态悬停颜色角色 `--leaf-color-danger-hover` / `LeafThemeTokens.dangerHoverColor`。
- **`Collapse` 分离卡片形态与标题增强**：新增 `variant="separated"` 分离卡片形态、`CollapseItem.icon` 前置引导图标、`CollapseItem.description` 标题说明，以及 `indicator`（`'chevron' | 'plus'`）展开指示器选项。
- **`Tabs` 标签计数徽标与内置可变字体**：`TabItem` 新增 `count` 属性以在标签右侧显示数量徽标，线形标签新增左右水平内边距；新增自包含思源黑体可变字体分片入口 `@ifhover/leaf-ui/fonts.css`（并在全量样式入口自动按需引入）。

### 改进与修复

- **全库圆角阶梯与按钮视觉规整**：统一全库圆角阶梯至 `4 / 8 / 10 / 12 / 14 / 16 / 20 / 24px`（新增 `--leaf-radius-popup` 与 `--leaf-radius-xl`）；规范 `Button` 水平内边距（`9 / 9 / 11px`，含图标侧 `7px`）、图文间距（`4 / 4 / 6px`）与图标尺寸（`14 / 18 / 20px`）。
- **`Tabs` 图标基线与指示条精度修复**：规范标签前置图标对齐，并修复高分屏缩放（如 125% DPR）下动画指示条底部 `2px` 边框亚像素变细及切换尺寸后的计算误差，保证线形选中指示条稳定呈现 2px。
- **文档站首页与阅读体验升级**：升级首页与文档阅读页视觉布局，采用灰底无边框悬浮左侧导航栏、集成顶部搜索框及极光光影首页背景。

### 破坏性变更与迁移说明

- **默认控件高度与密度步进调整**：基础控件高度 `--leaf-control-height` 由 `32px` 调整为 `36px`，小 / 大尺寸步进由 `±6px` 调整为 `±4px`（宽松密度 `sm / md / lg` 为 `32 / 36 / 40px`，选项行默认 `32px`；紧凑密度 `sm / md / lg` 为 `28 / 32 / 36px`，选项行默认 `28px`）。依赖旧 `32px` 高度的布局可通过 `ConfigProvider theme={{ controlHeight: 32 }}` 或 `tokens={{ controlHeightSm: 26, controlHeightLg: 38 }}` 恢复。
- **全库默认圆角阶梯升级**：保持 `--leaf-radius: 10px` 与 `borderRadius: 0` 全归零约定，部分组件默认圆角调整：`--leaf-radius-sm` / `--leaf-choice-radius`（`5px → 4px`）、`Tag` `sm / md / lg`（`4 / 5 / 6px → 4 / 6 / 8px`）、选择类与菜单浮层 `--leaf-radius-popup`（`14px` 外框搭 `10px` 选项，内联 `Menu` 项改为 `10px`）、`Card` 等内容面 `--leaf-radius-md`（`14px → 16px`）、气泡浮层 `--leaf-radius-lg`（`14px → 20px`）、弹窗与抽屉 `--leaf-radius-xl`（`14px / 16px → 24px`）。
- **按钮族尺寸收口（移除 `lg` / `icon-lg`）**：`Button`、`ButtonGroup` / `ButtonGroupItem` 与 `LinkButton` 的公开尺寸调整为 `'xs' | 'sm' | 'md'`（`md` 对应 `36px` 为最大默认尺寸），移除公开 `size="lg"` 与 `size="icon-lg"`；`ConfigProvider` 的 `theme.components.<Name>.controlHeight` 同步派生 `--leaf-component-<name>-height-xs`（内部复合组件 `ButtonControl` 及 `FloatButton`、`Pagination`、`Input` 等其余常规控件尺寸不变）。
- **`Button`、`Typography.Link` 与 `ButtonGroup` 接口重构**：移除公开 `Button` 的 `variant="text"` 与 `variant="link"`，以及 `Typography` 导出的 `Link` / `LinkProps`，请迁移至独立的 `<LinkButton>`；`Button` `variant="danger"` 由浅红底改为实底危险样式（配 `--leaf-color-on-danger` 与 `--leaf-shadow-control`）；`ButtonGroup` 由原 `./button` 移至独立入口 `@ifhover/leaf-ui/button-group`，并在 `ConfigProvider` 拆分为 `components.buttonGroup` / `components.buttonGroupItem` 独立配置。
- **`Collapse` 默认外观调整**：默认外观（`variant="default"`）调整为无外框分割线样式并移除内容区 `26px` 左侧缩进，`bordered` 改为按变体自适应（`default` 下默认 `false`，`separated` 下默认 `true`）；需保留独立卡片与边框阴影可传入 `variant="separated"` 或显式指定 `bordered`。

## 0.24.0 - 2026-12-04

### 新增功能

- **Table 行分组与列头展示配置**：新增 `rowGroup`（`TableRowGroup` / `TableRowGroupInfo`）按相邻行分组渲染横跨整表宽度的吸顶分组标题行；新增 `headerSplit`（控制非全边框模式下表头短竖分隔线）、`headerFontWeight`（覆盖表头字重，`md` 默认 `600`、`sm` 默认不加粗 `400`）；支持通过 `--leaf-component-table-header-background` / `ConfigProvider` `components.Table.headerBackground` 自定义表头背景，并在固定列总宽超出视口回退时输出开发期警告。
- **Tabs、Menu 与 Layout 扩展**：`Tabs`（及 `CardTabsProps`）新增 `divided`（控制线形标签栏底线，默认 `true`）与前置 `prefix` 插槽；`Menu` 新增 `embedded` 嵌入模式；`Layout.Sider` 新增 `header` 与 `footer` 插槽。
- **Badge 独立展示与选择卡片列数**：`BadgeProps.children` 改为可选，省略时直接在当前文档流内联渲染胶囊或圆点；`RadioGroup` 与 `CheckboxGroup` 的卡片外观（`variant="card"`）新增 `columns` 列数与响应式断点配置。
- **Select 本地搜索排序与命中高亮**：默认本地筛选（`filterOption === true`）保持全局子串匹配并将前缀匹配项优先排序（保留分组结构与组内顺序），自动以主色高亮字符串、数字及简单 JSX `label` 中的命中子串，并向 `optionRender` 第二个参数透传 `{ query, highlight }` 上下文。
- **组件主题变量扩展**：`LeafComponentTokens` 新增 `mutedColor`、`indicatorColor`、`indicatorBackground`、`indicatorShadow`。

### 改进与修复

- **DatePicker 输入图标与日历格布局**：日期/时间输入图标调整为前置纯展示图标并保持清除按钮贴合尾部；日历日期格统一为 `1:1` 正方形（`aspect-ratio: 1`），月/季/年粗粒度格收窄居中对齐。
- **浮层候选项间距与菜单行高调整**：`Select`（含虚拟列表）、`Dropdown`、`AutoComplete`、`Mentions` 与非树线模式 `TreeSelect` 候选项统一增加 `2px` 间隙；`Menu` 内联二级及更深子菜单、折叠浮动子菜单行最小高度提升至 `var(--leaf-control-height)`（默认 `32px`），`neutral` 外观未选中文字混色基准改为 `transparent` 以适配自定义或透明背景。
- **Table 滚动边界、工具列内边距与状态内容**：未传入 `maxHeight` 时默认仅开启横向滚动并收紧末行固定列阴影底边偏移，消除无高度限制时的纵向微滚动；选择列与独立展开列起始内边距改由独立变量 `--leaf-table-utility-padding-start`（默认承接 `--leaf-table-edge-start`）控制；`Table.Empty` / `Table.Error` 直接透传任意有效 `ReactElement` 而不再强行包裹在 `Result` 标题中。
- **浮层几何隔离与按钮悬停背景**：`FloatingPanel`（含 `Tooltip`、`Popover`、`Tour`）过滤外层容器私有变量并重置浮层表面几何；修复描边 `Button` 悬停背景变量以稳定保持内容表面色。

### 破坏性变更与迁移说明

- **移除 `Modal` / `Drawer` / `Confirm` 分区分隔线及默认底部浅灰底**：移除 `ModalProps.divided`、`DrawerProps.divided`、`Confirm` 内置底部横线及 `.leaf-modal--divided` / `.leaf-drawer--divided`，弹窗与抽屉统一通过容器留白组织层次（内嵌 `tabs` 顶部线形标签栏底线保持不变）；`Modal` 与 `Confirm` 页脚默认背景改为 `transparent`（如需浅灰底请通过 `ConfigProvider` 的 `components.Modal.footerBackground` / `components.Confirm.footerBackground` 显式配置），并在透明页脚上方补充隔离间距及无标题可关闭正文的右上角关闭按钮避让。
- **移除 `Card` 分层外观变体**：移除 `CardProps.variant`（`'default' | 'layered'`）与 `.leaf-card--layered` 样式，保留单一默认外观；请直接使用默认 `Card`。
- **`ScopedPortal` 局部变量隔离**：`ScopedPortal`（`Modal` / `Drawer`）不再从非 `ConfigProvider` 外层容器收集局部 `--leaf-component-*` 与组件内部私有变量（如 `--leaf-card-*`、`--leaf-tabs-*`），仅继承全局主题 token 与最近 `ConfigProvider` 的作用域配置；若曾依赖非 `ConfigProvider` 父容器局部变量穿透至弹窗内部，请改用 `ConfigProvider` 或直接传给弹窗自身。
- **组件默认外观与行为调整**：`Table` `size="sm"` 列头默认改为 `400` 不加粗（`md` 保持 `600`，需旧字重请显式传入 `headerFontWeight={600}`）；`Badge` 省略 `children` 时以独立内联模式渲染（显式传 `false` 仍不渲染）；浮层候选项默认保留 `2px` 间隙（如需紧凑排布可通过对应浮层 gap 变量覆盖）。

## 0.23.1 - 2026-12-01

### 改进与修复

- **Table 固定列悬浮阴影**：为设置 `fixed` 的左/右侧固定列增加内侧柔和悬浮阴影；当横向滚动使固定列处于悬空状态（未贴合对应边缘且未触发溢出回退）时通过透明度平滑显隐，配合 `ellipsis` 单行截断单元格时同步包裹内层文本以保证整列边缘阴影连续且不产生布局位移。

### 迁移说明

- **`Table` 固定列默认外观调整**：默认在横向滚动悬空的固定列内侧边缘呈现柔和阴影（浅色与深色模式分别对应 `6%` 与 `55%` 黑色内阴影，并支持 RTL 镜像）；若业务自定义样式在固定列使用了与内侧边界紧贴的阴影或溢出裁剪依赖，请按需检查视觉层级与显式样式覆盖。

## 0.23.0 - 2026-11-26

### 新增功能

- **Modal 与 Drawer 内嵌标签页**：支持通过 `tabs`（`ModalTabsProps` / `DrawerTabsProps`）在弹窗与抽屉顶部集成 `line` 标签页；有标题时位于标题下方，无标题时替代标题栏（`Drawer` 无标题时将 `extra` 移至标签栏右侧），默认保留已访问标签页内容状态，并同步补充中英文示例与 API 文档。

### 改进与修复

- **Collapse 与 Table 交互细节调整**：`Collapse` 调整标题行内边距以适当增加头部高度，并缩小容器基础圆角尺寸；`Table` 列宽拖拽直接复用列头原有右侧分割线，静止态不再绘制额外指示线，仅在悬停、聚焦或拖拽时高亮主色。
- **CSS 级联子层隔离**：拆分 `@layer leaf-ui.tokens, leaf-ui.primitives, leaf-ui.floating` 级联子层，修复基础控件与浮层样式之间的覆盖优先级冲突，同时保持外部未分层样式正常覆盖。
- **产物体积与依赖优化**：使用轻量内置 ICU 格式化器与色彩工具替代 `intl-messageformat` 和 `@ctrl/tinycolor` 直接依赖，将 `@dnd-kit/*` 与 `@tanstack/react-virtual` 改为启用排序或虚拟滚动时按需懒加载，移除未使用的 CJS 样式副本并开启发布 CSS 压缩。
- **运行时性能优化**：`Scrollbar` 滚动改为 DOM ref 直写并跳过 `scrollbar="hidden"` 的观察监听；`FloatingPanel` 与 `ScopedPortal` 祖先变量监听增加微任务合并与浅比对；`Tree` 缓存节点集合并单次遍历构建兄弟元数据；`Table` 增加行级 `React.memo` 隔离、列宽拖拽 `rAF` 节流与滚动/尺寸监听拆分；共享有界 `Intl` 缓存、单例 `matchMedia` 动效订阅、`useListMotion` 样式读取降频、主题/色板缓存与 `Tabs` O(1) 溢出检测。

## 0.22.0 - 2026-11-25

### 改进与修复

- **Table 视觉细节调整**：普通行悬停背景由 `4%` 调淡至 `2% --leaf-table-text`；选中行改用与悬停一致的中性浅灰底，且选中行再次悬停时保持颜色不变。
- **Table 树形数据与文档体验优化**：原生内置 `Table` 新增 `children` 嵌套树形行展开（支持 `indentSize` 与 `childrenColumnName`）、受控/非受控单列及多列排序、当前页全选与跨页保留已选项、列固定与列宽拖拽、虚拟滚动及服务端分页/排序支持，并同步精简重构中英文文档与示例。

### 破坏性变更与迁移说明

- **Table 原生重构，移除 `@tanstack/react-table` 与 `DataTable`**：
  - 表格组件统一重命名为 `Table` 并直接从主入口 `@ifhover/leaf-ui` 导出（保留 `@ifhover/leaf-ui/table` 标准按需子路径），彻底移除 `@ifhover/leaf-ui/table/tanstack` 子路径、`@tanstack/react-table` 可选依赖、`DataTable`、`useDataTable` 与 `useDataTableSelection`。
  - 迁移为声明式 `columns`（`TableColumn<TData>`：`title` / `dataIndex` / `key` / `render` / `align` / `width` / `minWidth` / `maxWidth` / `flex` / `fixed` / `ellipsis` / `sorter` / `sortDirections` / `resizable` / `onCell` / `onHeaderCell`），行交互通过 `rowSelection`、`expandable`、`sort` / `defaultSort` / `onSortChange` / `multiSort` / `manualSorting` / `manualPagination` / `onRow`、`resizable`、`virtual`、`pagination` 配置；移除多级分组表头与客户端分组聚合。
  - `ConfigProvider` 的区域默认配置键由 `components.DataTable` 统一为 `components.Table`（对应 `TablePresentationProps`），语言资源中的 `dataTable` 词条合并至 `table` 分组；同时移除内部变量 `--leaf-table-selected-hover-background`。
- **`Pagination` 默认外观调整**：默认 `variant` 由 `'ghost'` 调整为 `'outline'`（需无边框外观请显式传入 `variant="ghost"`）；上一页与下一页按钮去除可见文字，改为正方形纯图标按钮并通过 `aria-label` 保留无障碍名称（同步应用于 `Table` 未知总数分页）。

## 0.21.0 - 2026-11-25

### 改进与修复

- **Button 外观、交互与内边距调整**：参考 Ant Design 为默认描边（`outline`）与实底（`solid`）按钮增加轻量底阴影（`--leaf-shadow-control`）；`outline` 悬停时边框与文字切至主题色悬停态（`--leaf-color-primary-hover`）、按下后变深（`--leaf-color-primary-link-active`），`solid` 补充悬停主色态，`danger` 调整悬停/按下浅红深度（50% / 100%），并移除按钮按下 `1px` 垂直位移；`sm / md / lg` 水平内边距扩大至 `11 / 15 / 19px`（含图标侧 `7 / 11 / 15px`）。
- **输入与选择字段家族悬停、聚焦外环与选定态统一**：字段家族（`Input`、`Select`、`InputNumber`、`Textarea`、`DatePicker`、`Cascader`、`TreeSelect`、`AutoComplete`、`ColorPicker` 及 `InputOTP`）默认悬停边框切至 `--leaf-color-primary-hover`，聚焦/展开外环收敛为 `2px` 10% 透明混合，`ColorPicker` 移除悬停浅灰底；`Select`、`Cascader`、`TreeSelect` 与 `TimePicker` 已选项统一改为浅主题色底（`--leaf-color-primary-soft`）并移除右侧对号图标（`TimePicker` 居中排布），未选项悬停保持中性灰底与正文黑色文字。
- **修复多组件已选态被悬停覆盖的问题**：保证 `Select`、`Cascader`、`TreeSelect`、`TimePicker`、`DateRangePicker` 侧栏预设、`Calendar`（分段按钮、月份与日期格）、`DatePicker`、`Tabs`、`Carousel` 指示点与 `InputOTP` 的已选状态在悬停或按下时不被覆盖。
- **Modal 与 Drawer 恢复标题栏底边框**：开启 `divided` 时在标题栏下方与页脚顶部同时显示 `1px` 细分隔线并垂直居中关闭按钮（`Modal size="mini"` 与 `Confirm` 保持无标题底线的紧凑确认布局，`Drawer` 维持默认 `divided={false}` 及悬浮外边距、圆角、拖拽关闭与缩放行为）。
- **DataTable 表格视觉回调与工具列对齐优化**：表格视觉回调至 `0.17.3` 风格（浅灰表头、`600` 字重正文色表头、非末列 `1px × 1.6em` 短竖分隔线、`70%` 柔化边框、`bordered` 全单元格网格、`4% / 2%` 悬停与斑马纹、`6% / 10%` 主题色选中行与激活排序/拖拽指示），并优化选择列与首列展开列左对齐及列宽（`sm / md` 选择列默认 `30 / 34px`），消除首列左侧多余空白。

### 破坏性变更与迁移说明

- **移除 `DataTable` 卡片外观、上方编排属性与 `size="lg"`**：移除 `DataTable` 的 `variant`、`title`、`description`、`extra`、`tabs` 与 `topContent` 属性及其内部对 `Card` / `Tabs` 的耦合；需要卡片包裹、标题、标签栏或上方工具栏时，改由外部 `Card`、`CardTitle`、`Tabs`、`Flex` 等组件组合。`Table` / `DataTable` 的 `size` 收敛为 `'sm' | 'md'`（移除 `'lg'`，原 `16px 16px` / `55px` 行高作为默认 `'md'`，运行时未知尺寸值回退至 `'md'`）。
- **`Card` 回退至 `0.17.3` 视觉与变体**：移除 `CardProps.divided`、`.leaf-card--divided` 及默认浅灰底/顶部分割线页脚（页脚回归透明块级容器，多按钮操作建议配合 `Flex` 排版），重新恢复 `variant?: 'default' | 'layered'` 与 `selected?: boolean` 及 `0.17.3` 标题、描述与柔化边框几何；同时保留 `padding`、无正文标签页与 `Skeleton` 加载等后续能力。

## 0.20.0 - 2026-11-24

### 新增功能

- **DataTable 上方扩展内容区**：新增 `topContent` 属性，支持在表格上方（标题与标签栏下方）插入铺满宽度的筛选栏或提示区域；在 `variant="card"` 卡片外观下自带与 `Card` 一致的正文内边距。

### 改进

- **Result 与 Empty 图标与排版规范优化**：将无边框图标底座由 `32px`（`16px` 图标）放大至 `40px`（`20px` 图标），`Result` 标题与描述分别调整为大号文字（`--leaf-font-size-lg`）与小号次要文字（`--leaf-font-size-sm`），并统一操作区上间距为 `--leaf-spacing-md`。

## 0.19.0 - 2026-11-24

### 新增功能

- **DataTable 卡片外观、标题区与标签页**：`DataTable` 新增 `variant="card"`（由 `Card` 包裹全宽表格、表格首末列外侧内边距对齐卡片内边距、分页直接嵌入卡片主体底部而不使用 `Card` 页脚），并支持与 `Card` 一致的 `title`、`description`、`extra` 与 `tabs` 定制上方区域。
- **独立控件外框主题变量**：`LeafThemeTokens` 新增 `frameBorderColor`（输出 `--leaf-frame-border-color`），用于按需统一控制实底/危险 `Button` 与 `Switch` 等控件外框。

### 改进与修复

- **聚焦、分页、表格与线形标签页交互调整**：输入与选择字段家族聚焦态恢复 `--leaf-color-primary` 边框与淡化 `12%` 主题色外环；`Pagination` 当前页切换为 `solid` 按钮外观并保持悬停静止与不可点击；`Table` 表头底部分割线调整为 `1px`；默认线形 `Tabs` 恢复主题色交互反馈、底部 `1px` 基准分割线与平滑滑移指示条（`card` / `segmented` 保持中性）。
- **修复日期区间快捷按钮选中后悬停无反馈**：`DateRangePicker` 侧边快捷按钮选中态（`aria-pressed="true"`）改通过 `Button` 状态变量覆盖，修复选中后再悬停或按下无法改变背景色的问题。

### 破坏性变更与迁移说明

- **移除 `Card` 分层外观变体**：`Card` 移除 `variant` 属性（`'default' | 'layered'`）、`.leaf-card--layered` 类名与分层卡片样式，保留单一默认外观；使用 `Card` 自身及其 `description`、`footer` 即可。
- **拆分 `borderColor` 与控件外框职责**：`LeafThemeTokens.borderColor` 不再额外输出 `--leaf-frame-border-color`，仅用于覆盖常规中性边框 `--leaf-color-border`（避免仅微调中性边框色时意外给 `Button` `solid` / `text` / `danger`、`Switch`、`Alert` 语义状态等套上边框）；需要为实色/危险按钮、开关等统一加外框时，改用新增的 `LeafThemeTokens.frameBorderColor`（`text` 按钮和 `Alert` 语义状态始终保持自身结构与语义边框）。

## 0.18.0 - 2026-11-23

### 新增功能

- **Loading 扩展加载动画变体**：新增 12 种预设 `variant`（`spinner`、`ring`、`dual`、`orbit`、`chase`、`dots`、`wave`、`bars`、`pulse`、`grid`、`blocks`、`flip`），支持通过 `ConfigProvider` 的 `components.Loading.variant` 统一配置默认加载动画。
- **Skeleton 独立骨架元素**：导出 `Skeleton.Avatar`、`Skeleton.Button`、`Skeleton.Input`、`Skeleton.Image`（及独立具名组件 `SkeletonAvatar`、`SkeletonButton`、`SkeletonInput`、`SkeletonImage`）以按需组合骨架占位。
- **InputNumber 分体步进**：新增 `variant="split"`，将减少与增加步进按钮分置于输入框两侧。
- **Checkbox 选项描述**：`CheckboxGroup` 选项（`CheckboxOption`）新增 `description` 辅助说明文案，并兼容默认、`card` 与 `list` 外观下的首行居中对齐。
- **Confirm 队列、图标与失败续播**：支持连续调用 `useConfirm().confirm()` 按队列顺序弹出、自定义 `icon`（传入 `null` 可隐藏图标）、`showCancel={false}` 单按钮提示；当异步 `onConfirm` 抛出异常时自动关闭当前框（返回 `false`）并顺位弹出单按钮 `danger` 失败提示框。
- **DataTable 斑马纹与单行省略**：新增 `striped` 斑马条纹与列配置 `meta.ellipsis` 单行截断省略支持；`Card`、`Modal`、`Drawer` 新增统一/分区域 `padding`（`number | string | 'none' | { header?, body?, footer? }`）与 `Card` `divided` 控制。
- **单色主题预设**：`ConfigProvider` 新增 `primaryColor="neutral"` 自适应黑白灰单色主色，深浅色模式下自动反转 `--leaf-color-primary` 与 `--leaf-color-on-primary`。

### 改进与修复

- **浮层箭头与定位**：优化 `Tooltip` 与 `Popover` 在 `top` / `bottom` / `left` / `right` 及 `-start` / `-end` 12 个方位下的箭头坐标对齐，使箭头紧随触发元素中线指向而不因偏移裁切，同时收紧组件示例按钮组间距。
- **多层级与交互细节**：优化 `Cascader` 默认 `popupWidth="auto"` 展开适配、列区间滚动与搜索键盘导航；折叠态 `Menu` 叶子项补充 `Tooltip` 提示；`Drawer` 在底部方向默认启用滑动关闭手柄（`showSwipeHandle`），统一圆角留白并保持纯白/表面净面。
- **工程质量与样式体积**：补充全库交互、无障碍与高密度测试覆盖，并通过复用语义过渡 token 与去除重复规则进一步压缩核心 CSS 产物体积。

### 破坏性变更与迁移说明

- **中性黑白灰默认外观与零消费颜色变量退役**：
  - 主题默认回归以中性灰阶与干净白底为主的界面层次：`Tabs`、`Menu`（`variant` 默认由 `'primary'` 调整为 `'neutral'`）、`Table` / `DataTable`（表头还原 `surface` 背景与 `text-muted` 500 字重）、`Pagination`、`Transfer`、`Steps`、`Anchor`、`Breadcrumb`、`Splitter`、`Carousel`、`Collapse`、`Descriptions`、`Empty`、`Upload` 拖拽区、`InputOTP` 与字段家族聚焦态均默认使用中性色反馈（保留通过 `variant="primary"` 或 `ConfigProvider` 局部覆盖主色的能力）。
  - 调整中性明度阶梯并停止向全局 CSS 与 Tailwind 输出 64 个零消费中间色阶与废弃推导变量（如 `--leaf-color-neutral-100`~`-900`、`--leaf-color-*-light-N/-dark-N`、`primary-indicator`、`primary-focus`、`primary-fill-border`、`primary-ink*`、`danger-hover`、`*-soft-active` 等），同时从 `LeafThemeTokens` 移除无消费的 `primarySoftActiveColor` 与 `dangerHoverColor`（`generateColorScale`、`neutralColorScale`、`generateColorShades` JS 工具函数继续保留导出）；输入与选择字段家族悬停加固为 `--leaf-color-border-hover`，聚焦统一呈现 `--leaf-color-text-muted` 边框与 `3px` 柔光外环。
- **默认基准控件高度调整为 `32px`**：`comfortable` 默认单行控件高度由 `34px` 调整为 `32px`（`compact` 由 `30px` 调整为 `28px`）；如需延续旧高度，请配置 `ConfigProvider theme={{ controlHeight: 34 }}`。
- **Button 收敛与 SplitButton 迁移**：
  - `ButtonVariant` 新增 `'danger'`，危险按钮收敛为单一浅底红字外观（移除危险描边/文字/链接组合）；旧 `ButtonProps.danger` 标记为 `@deprecated` 并回退至 `variant="danger"`。默认 `outline` 改为无静止阴影的纯边框实现。
  - `ButtonSize` 扩展为 `'sm' | 'md' | 'lg' | 'icon' | 'icon-sm' | 'icon-lg'`，移除 `ButtonProps` 与 `FloatButtonProps` 的 `startIcon` / `endIcon`（图标直接作为 `children` 传入，`loading` 与图标紧邻的边侧自动收窄内边距），并移除多余内部 `.leaf-button__content` / `__icon` / `__label` DOM 包裹节点。
  - 移除 `SplitButton`、`SplitButtonProps` 与 `.leaf-split-button`，统一改用 `<ButtonGroup><Button>...</Button><Dropdown ...><Button size="icon"><ChevronDown /></Button></Dropdown></ButtonGroup>` 组合实现；`ButtonGroup` 新增 `variant` 并自动向后代 `Button` / `Dropdown` 同步尺寸、变体与禁用态。
- **Modal / Confirm / Drawer / Tabs / Card 接口收敛**：
  - 移除 `Modal` 与 `Drawer` 的头部底线（`divided` 仅控制底栏顶线）及内嵌 `tabs` 属性（`ModalTabsProps` / `DrawerTabsProps`），请在正文内直接组合 `Tabs`；同步将 `Modal` / `Drawer` 关闭按钮统一固定于右上角与标题首行居中对齐。
  - `Modal` 新增 `size?: 'md' | 'mini'` 与 `danger?: boolean`，移除 `ModalBase` 内部 `.leaf-confirm-error` 错误条；`ConfirmOptions.type` 移除 `'info'`（默认 `'default'` 展示中性信息图标），`Confirm` 复用 `340px` `mini` 结构并调整 `footer` / 标题描述间距与 `Card` 对齐（移除 `CardProps.selected` 与 `.leaf-card--selected`）。
  - `TabsProps` 移除 `tone`（`'solid'`）与 `shape`（`'pill'`），仅保留 `type?: 'line' | 'card' | 'segmented'`，自定义滑块颜色或圆角请使用 `indicatorBackground` / `radius` 等组件 token。
- **Pagination / Result / Empty / Alert / Radio / Checkbox / Table 默认行为迁移**：
  - `Pagination` `variant` 默认由 `'outline'` 调整为 `'ghost'`（无边框当前页配白底黑框）；上/下一页新增文字标签并优化 `showSizeChanger` / `showQuickJumper` 紧凑排版。
  - `ResultProps` 与 `EmptyProps` 移除 `size` 及 `ResultProps.status` 中的 `'info'`，统一为紧凑单一尺寸与无框柔底图标底座。
  - `AlertProps.type` 移除 `'info'` 并新增默认 `'default'`（白底黑字配中性边框），统一 `14px` 标题与 `10px 12px` 内边距配减淡语义底色。
  - `Radio` / `Checkbox` 的 `variant="card"` 与 `list` 调整为 `--leaf-radius`（`10px`）与 `10px 12px` 紧凑留白，卡片选中项切换为 `primary-soft` 底色并将控件与首行标题居中对齐。
  - `Table` / `DataTable` 默认 `size` 由 `'lg'` 调整为 `'md'`（如需原宽松行高请显式传入 `size="lg"`）；移除 `DataTableProps.renderRowHeader` 及对应本地化词条；`bordered` 收敛为仅保留外框与四角圆角，空数据态统一复用 `Result` 渲染并保留选中行悬停静默。

## 0.17.3 - 2026-11-18

### 修复

- 修复 `Tooltip` 与 `trigger="hover"` 模式下的 `Popover` 在触发元素被鼠标点击获得焦点后、鼠标移开无法自动关闭，以及按 `Escape` 收起后再次悬停移开仍被旧聚焦状态阻止关闭的问题；现在仅键盘聚焦保持展开，指针点击聚焦不触发展开并在移开鼠标后按 `leaveDelay` 正常收起。
- 修复共享浮层箭头（`Tooltip` 与 `Popover`）在左侧或右侧展示时未对调伪元素宽高（`5px × 16px`）导致箭头展示不全的问题，同时改用与物理方位 `data-side` 一致的定位坐标以保持 RTL 下箭头方向正确。

## 0.17.2 - 2026-11-18

### 修复

- 修复多浮层叠加时的 `z-index` 冲突：通过共享叠层分配机制为同时激活的 `Modal`、`Confirm`、`Drawer`、`ImageViewer` 与 `Tour` 按打开顺序递增计算基于 `--leaf-z-index-modal` 的遮罩 `z-index`，并在退出动画结束后释放层级、所有浮层关闭后自动归零。
- 同步更新叠层面板内的 `--leaf-z-index-popup` 变量，使上层 `Modal` / `Drawer` / `Tour` 内部的 `Select`、`Dropdown` 等弹出面板始终位于当前浮层之上且低于更高叠层。
- 避免未打开且未设置 `forceRender` 的 `Modal` / `Drawer` 预先在 `document.body` 插入空的 `.leaf-portal-scope` 占位容器。

## 0.17.1 - 2026-11-17

### 修复

- 修复 `DataTable` 在自动浏览器按需样式入口下 `table.css` 晚于 `tabletanstack.css` 加载、导致 `.leaf-table__cell` 覆盖 `.leaf-data-table__utility`（`padding-inline: 8px`）与 `.leaf-data-table__record-cell`（`padding-block: 6px`）并使选择列内复选框偏右挤边的问题，同时调整自动样式切片的父子组件样式导入顺序并提升相关选择器权重。
- 修复 `Tabs` 处于带 `inert` 或 `hidden` 的弹窗或隐藏祖先容器内时，解除遮蔽后移动指示条未重新测量几何位置与宽度的问题（含 ShadowRoot 宿主监听）。
- 将 `Modal` 与 `Drawer` 内嵌标签页的 `contentRef` 类型调整为 `Ref<HTMLDivElement>`，保持对 React 18 的类型兼容。

## 0.17.0 - 2026-11-17

### 新增功能

- 为 `Modal` 与 `Drawer` 新增 `tabs` 属性（及 `ModalTabsProps` / `DrawerTabsProps` 类型），固定使用顶部 `line` 标签页：标签栏固定在正文滚动区上方，标签面板进入滚动区域；省略标签项 `children` 时可作为正文状态切换器，无标题时关闭按钮及 `Drawer` `extra` 自动移至标签栏行尾。

### 改进与修复

- 确保 `Modal`、`Drawer` 使用 `tabs` 时，即使设置 `divided={false}` 也始终保留标签栏底部分割线（同步确认 `Card` 在 `bordered={false}` 时保留标签栏底线），有标题时自动隐藏标题底线避免双线，并保持 `Modal` 切换标签页时高度立即更新。
- 修复 `Tabs` 空条目渲染时的无状态循环重渲染，并在 `Confirm` 与 `FileList` 复用的 `ModalBase` 中隔离 `Tabs` 依赖。
- 调整 `DataTable` 选择列默认宽度为 `34px`（启用 `bordered` 时计入单元格边框宽度），避免多选框在固定或带边框列布局下被裁切；同步更新中英文 `Modal`、`Drawer` 使用文档与示例。

## 0.16.7 - 2026-11-17

### 改进与修复

- 修复 `Card` 同时包含 `title` 与无面板 `tabs`（或 `cover`）时，正文区 `.leaf-card__body` 上边距被意外置为 `0` 的问题，使正文四边保留一致内边距。
- 优化 `Card` 内嵌 `tabs` 的 `items` 引用稳定性与非字符串 `title` 下的 `aria-labelledby` 关联（并确保 `Tabs` 将 `aria-labelledby` 转发至 `role="tablist"`），同时去除 `loading` 结束时正文容器与 `Skeleton` 叠加的重复位移渐显。
- 调整 `Card` 在 `cover` 紧邻 `tabs` 或 `footer` 时的顶部圆角与页脚间距，并将正文非末项底边距收敛为 `min(16px, var(--leaf-card-padding))` 以遵循较小的自定义卡片内边距。

## 0.16.6 - 2026-11-17

### 修复

- 修复 `Card` 使用 `tabs` 且所有标签项未传入 `children`（仅用于切换 Card 内容区域状态）时，仍渲染空标签面板并展示额外内边距与无效 `aria-controls` 的问题。
- 修复无面板 `tabs` 紧邻 `Card` 正文或页脚时的顶部间距，并在未传入 `Card` `children` 且处于 `loading` 状态时保留正文骨架屏占位。
- 更新中英文 `Card` 使用文档，说明省略标签项 `children` 作为状态切换器的用法。

## 0.16.5 - 2026-11-14

### 改进与修复

- 将所有组件样式、设计变量与关键帧动效统一包裹进 CSS `@layer leaf-ui`，便于项目内的工具类或主题覆盖组件默认样式。
- 输入、选择与日期 / 时间选择器默认宽度改用 `:where(...)`（`(0,0,0)` 权重）与局部 CSS 变量 `--leaf-field-width`，浮层组合选择器改为 `:where(.leaf-floating)`，避免覆盖 Tailwind 工具类或在按需跨文件加载时产生默认宽度冲突。
- 修复 `DateRangePicker` 在展示侧边快捷区间（无 `showTime`）时因内层固定面板宽度导致内容区域溢出并出现横向滚动条的问题。
- 同步更新中英文 Tailwind CSS 与快速开始指南，说明层叠顺序声明与未分层全局 reset CSS 的处理方式。

### 迁移说明

- 所有组件样式现位于 `@layer leaf-ui`；使用 Tailwind CSS 4 时请在入口 CSS 最前面声明 `@layer theme, base, leaf-ui, components, utilities;`，使用 Tailwind CSS 3 时建议在 `@tailwind base;` 前声明 `@layer base, leaf-ui, components, utilities;`，防止按需导入的组件样式晚于工具类加载而改变层叠优先级。
- 若宿主项目存在未包裹在 `@layer` 中的全局重置样式（reset CSS），按 CSS Cascade Layers 规范其优先级高于 `@layer leaf-ui`，需移入 `@layer base`（或早于 `leaf-ui` 的层）中并在应用入口优先引入。
- 表单控件默认宽度现为 `(0,0,0)` 权重且读取 `--leaf-field-width`，业务代码可直接通过工具类（如 `w-full`、`w-80`）或设置 `--leaf-field-width` 覆盖默认宽度。

## 0.16.4 - 2026-11-14

### 补发与改进

- 补回 `0.15.1` 分支遗漏的高优先级样式、颜色角色、圆角比例、表面层级与交互反馈调整，覆盖表单、选择器、浮层、Tabs、Transfer、Upload、Slider、Progress、Modal、Drawer 等组件，并同步中英文 API、主题与设计资源文档。
- 统一净白内容面、边框与分割线层级，收敛默认动效与按压反馈；Tabs 支持 `tone` / `shape`，Transfer 采用双栏单层面板，组件主题 token 与颜色审计基线同步更新。
- 文档部署改为只构建当前 `@ifhover/leaf-ui` `latest` 版本，同时生成根站点和对应的 `/v/X.Y.Z/` 快照，不再拉取或部署旧版本文档。

### 迁移说明

- 基础圆角由 `8px` 调整为 `10px`，并按控件尺寸派生 `8 / 10 / 12px`；依赖旧圆角、边框、阴影或灰色底板的自定义样式需要检查，显式组件覆盖继续优先。
- Tabs 新增 `tone?: 'soft' | 'solid'` 与 `shape?: 'default' | 'pill'`；`card` / `segmented` 默认使用主题浅底滑块。Transfer、Slider、Progress、Upload、Modal、Drawer 及选择类组件的默认表面或动效反馈也有调整，按需使用显式 token 和属性保持旧布局。
- 文档站不再提供旧版本路径；需要旧版本 API 时请以项目实际安装的包版本和类型声明为准。

## 0.16.3 - 2026-11-14

### 改进与修复

- 优化 DataTable 的排序箭头、行悬停与选中反馈，改用当前表格表面的中性混合色，并统一不同尺寸的横向内边距。
- DataTable 内部分页器在 `lg` 与 `md` 表格中使用 `md` 尺寸，在 `sm` 表格中使用 `sm` 尺寸；新增中英文尺寸示例。
- 修复 Pagination 上一页 / 下一页按钮在小尺寸下的图标-only 方形布局，并同步所有尺寸的按钮宽度与内边距。

### 迁移说明

- DataTable 的 `sm` / `md` 横向内边距由 `8px` 调整为 `12px` / `14px`；行悬停、选中与选中悬停背景现在基于当前表面分别混入 4% / 6% / 10% 的文字或主题色。依赖旧间距或表头灰底的自定义样式需检查，显式组件状态覆盖继续优先。
- DataTable 内部分页器不再完全跟随表格尺寸：`lg` 与 `md` 默认为 `md`，`sm` 默认为 `sm`。传入 `pagination.size` 仍可显式覆盖。

## 0.16.2 - 2026-11-04

### 改进

- Alert 改为无边框的状态浅色背景，标题使用 500 字重与对应状态色；仅标题时收紧留白并使用与输入框相同的圆角，带描述时放大标题、增加内边距及标题与描述的间距。
- 默认成功色与警告色小幅调深，同步更新浅深模式色板、主题示例与设计资源。

### 迁移说明

- Alert 仅标题时默认内边距为 8px 12px，带描述时为 16px，标题与描述间距为 8px。默认边框宽度为 0，显式组件背景、颜色、边框、圆角与内边距覆盖继续优先；依赖旧外观的布局需检查留白和标题换行。
- 默认成功基色由 `#52c41a` 改为 `#4bb418`，警告基色由 `#faad14` 改为 `#e69f12`，相关语义组件及派生浅底同步变化。需要旧色时通过 `theme.tokens.successColor` / `warningColor` 显式设置。白字实底的对比度仍低于普通文字的 4.5:1，可通过 `onSuccessColor` / `onWarningColor` 调整前景；Alert 标题使用基色，需确认自定义主题下的实际对比度。

## 0.16.1 - 2026-11-03

### 改进与修复

- 线形 Tabs 的尺寸和选中反馈参考 Ant Design，增加完整分割线，选中线铺满标签宽度并采用无过冲缓动；Card 内嵌 Tabs 与独立标签页共用尺寸规则。
- 小尺寸分段 Tabs 减少上下内边距，ColorPicker 的格式切换同步生效；尺寸示例直接展示组件默认外观。
- 优化 Select、Transfer 的选项查找、选择状态与搜索结果复用，减少大列表交互中的重复遍历；多选标签折叠缓存宽度，并在内容、字体或区域配置变化时更新。
- 文档站按需加载首页，工作台预览首次切换时挂载，减少普通组件文档的初始加载内容。

### 迁移说明

- 线形 Tabs 默认小 / 中 / 大高度改为 38 / 46 / 56px，小、默认尺寸共用基础字号；标签左右内边距为 0，默认项间距为 32px，选中线统一为 2px 直角横线。Card 不再增减 Tabs 高度，也不根据标题行设置最小高度；请检查依赖旧高度、内边距或指示线形态的自定义样式，显式组件高度、字号和间距覆盖仍优先。
- 小尺寸分段 Tabs 默认上下内边距由 3px 改为 2px，左右仍为 3px；显式组件内边距覆盖仍优先。

## 0.16.0 - 2026-11-03

### 新增与改进

- ColorPicker 支持通过 `children` 传入自定义触发按钮，纯色和渐变模式均可使用，保留按钮事件、ref、键盘操作和表单提交、清除与重置能力；新增中英文用法示例。
- Button 图标示例补齐小、中、大三种尺寸，并缩短尺寸标签与按钮之间的距离。

### 修复

- 修复 Tooltip 内部滚动视口的圆角裁掉边缘文字的问题，保留外层圆角和留白。
- 修复 Select、AutoComplete、Cascader、TreeSelect、Mentions 及日期 / 时间浮层基础文字未跟随字段尺寸的问题；同时修复 TreeSelect 内部树覆盖浮层字号的问题。

### 迁移说明

- 危险描边、文字和链接按钮的默认文字改用 `danger` 基色；危险描边按钮的文字和边框在悬停时变浅、按下时变深，与危险链接共用状态颜色。实底前景和显式组件 / 状态覆盖继续遵循原有规则，请检查自定义主题的文字对比度。
- 选择类及日期 / 时间浮层基础文字跟随控件尺寸，`sm` 使用小字号；日历日期格和内部独立控件保留自身字号，显式组件字号和 `popupStyle` 覆盖优先。依赖原浮层字号的自定义布局需检查文字换行。

## 0.15.0 - 2026-11-02

### 新增与改进

- 新增 `AvatarUpload`，支持单张头像选择、异步校验与上传中的转圈反馈、成功后的图片展示，以及悬停或键盘聚焦时的重新上传入口。
- 头像上传复用 Upload 请求、校验与表单能力，支持独立的 `ConfigProvider.components.AvatarUpload` 默认配置和多语言提示。
- 整理中英文上传示例：将并发演示合入拖拽上传，新增受控文件列表，手动上传按钮根据文件状态禁用无效操作，并说明头像临时预览地址与服务返回地址的区别。

### 迁移说明

- Upload 移除 `paste` 和 `listType="picture-card"`，请删除实例与全局默认配置中的对应属性。单张头像上传改用从包根入口或 `@ifhover/leaf-ui/upload` 导出的 `AvatarUpload`；多文件图片卡片展示继续使用独立的 `FileList`。

## 0.14.1 - 2026-11-02

### 改进与修复

- Tabs 尺寸示例按样式分行、尺寸分列展示；大尺寸增加标签留白和项间距，Card 内嵌 Tabs 恢复标签左右内边距并降低默认标签栏高度。
- 链接按钮与线形 Tabs 未选中标签的悬停、按下文字色按 Ant Design 色板派生，颜色过渡分别使用 200ms 和 300ms。
- Radio 移除按下缩小，选中圆框和卡片边框使用主题色，选中圆点采用 Ant Design 的 300ms 过渡。
- 完善 Modal `confirmText`、`cancelText` 的内容类型、语言回退、自定义底部和隐藏底部说明；同步中英文文档与设计资源。

### 迁移说明

- 线形 Tabs 默认选中文字改用主题色，未选中文字改用正文色；选中标签保持主题色。自定义主题色请确认文字对比度。
- 链接按钮与线形 Tabs 的默认文字反馈及过渡时间发生变化，`primary-hover` 默认改用 Ant Design 色板第 5 档；时长随区域 `motionDuration` 缩放，显式组件文字、主题动作色与状态覆盖继续优先。
- Card 内嵌 Tabs 默认标签栏高度减小 4px，并恢复左右内边距；显式 Tabs 高度配置继续优先。需要检查依赖原标签栏高度或零内边距的自定义样式。
- Radio 选中边框直接使用主题基色，取代对比度调整后的指示色；显式 Radio 组件边框和状态覆盖继续优先。按下不再缩放，圆点过渡取消弹性回弹，并遵守减少动态效果设置。

## 0.14.0 - 2026-11-01

### 新增与改进

- Tooltip 默认使用更圆润的浮层和带圆角的宽箭头，新增 `arrow` 属性控制箭头显示；Popover 同步增加浮层箭头与圆角卡片外观。
- Tabs 尺寸示例完整展示线形、卡片和分段三种形态，小尺寸分段控件减少内部上下留白。
- ColorPicker 悬停背景覆盖整个字段外框；普通链接按钮使用主题色，Menu 主外观选中背景调整为更轻的 5% 主题色；同步设计资源与中英文文档。

### 迁移说明

- Tooltip 默认显示箭头并调整圆角；需要保持无箭头外观时设置 `arrow={false}`。Popover 默认显示箭头，使用者需要检查与自定义浮层遮挡或定位相关的样式。
- 普通 `Button variant="link"` 的默认文字由 `primary-ink` 改为主题基色 `primary`，按下使用 `primary-active`；危险语义和显式组件 / 状态覆盖继续优先。自定义主题色请确认文字对比度。
- Menu 默认 `primary` 外观的选中背景由 8% 减淡为 5% 主题色，内联与浮动子菜单同步生效；`neutral` 和 `raised` 外观保持原样。

## 0.13.2 - 2026-11-01

### 新增与改进

- DataTable 新增 `bordered`，支持包含分组表头的完整行列网格；表头颜色、600 字重、字号行高、间距、短竖向分割线、排序箭头与顶部圆角对齐 Ant Design。
- DataTable 新增 `renderRowHeader`，在每条记录的正常列上方展示订单等信息，选择控件跨信息行与数据行；可选详情继续使用 `renderExpandedRow`。同步中英文带边框订单示例。
- 默认中性基色恢复为纯灰 `#707070`，共享文字、表面与边框不再默认偏蓝；同步主题文档、设计资源和 Figma 导出。

### 迁移说明

- DataTable 移除 `toolbar` 和 `bleed`，删除实例及 `ConfigProvider.components.DataTable` 中的对应配置。筛选和其他操作控件放在表格外部，不再提供卡片内贴边表格；旧 JavaScript 参数会被忽略。
- DataTable 默认 `size` 由 `md` 改为 `lg`，默认 `striped` 改为 `false`，所有尺寸的表头与正文共用 14px 基础字号、22px 行高。需要原中号尺寸时显式设置 `size="md"`，需要交替背景时设置 `striped`。
- 默认中性基色由 `#6c737e` 改为 `#707070`；需要此前色调时设置 `theme.tokens.neutralColor: '#6c737e'`，显式主题颜色继续保留其色相。

## 0.13.1 - 2026-11-01

### 新增与改进

- Form 的 `settings` 布局改为使用 `labelWidth` 控制左侧标签列，右侧控件默认占用去除间隙后的剩余空间；`labelWidth` 支持数字、百分比、`rem` 和 `clamp()` 等 CSS 字符串。`settingsControlWidth` 仍可显式固定右侧控件列。
- Input 将两侧留白移入原生输入区域，无附加元素时原生 input 铺满外框内部；Switch 关闭态浅色轨道改用更浅的中性背景。

### 迁移说明

- `settings` 表单的默认列分配发生变化：左侧标签列现在读取 `labelWidth`，右侧控件使用剩余宽度。需要固定右侧列时继续设置 `settingsControlWidth`；数字按像素处理，字符串接受 CSS 值。
- Input 自定义 `.leaf-input` 外壳内边距的样式需要检查是否重复留白；InputSearch、InputMask 等复用 Input 的组件同步生效。
- Switch 关闭态浅色模式轨道改用 `option-hover` 背景；深色模式、显式主题覆盖和开启态颜色保持原有契约。

## 0.13.0 - 2026-11-01

### 新增与改进

- DataTable 新增 `bleed`，直接放入 Card 正文或内嵌标签页时，表格左右贴边，工具栏和分页补回相同的横向内边距，上下留白保留。卡片内表格示例移至 Table 文档，基础用法补充分页。
- DataTable 统一使用简洁外观，增加表头高度，减淡表头文字和下方横线；默认斑马纹、固定表头、固定列和行交互继续可用。
- Tag 提供 `soft` 浅色背景与颜色文字、`solid` 颜色背景与白色文字两种外观，统一选中前后的圆角，缩小关闭图标的悬停背景。中英文颜色、外观和图标示例展示全部内置颜色及自定义颜色。
- 默认中性色改为偏蓝灰；成功、警告和危险基色调整为 Ant Design 对应色值，info 继续使用 `#1677ff`。同步主题示例、设计资源和 Figma 导出。
- Menu 菜单项统一字重，调整一级文字、子菜单缩进和颜色；代码展开与点击展开使用相同过渡，修复首次及懒加载展开、嵌套子菜单动画和主题色按下反馈。

### 迁移说明

- 本次 `0.x` 次版本包含 API 移除和默认外观变化。DataTable 移除 `variant`、`columnDividers` 和 layered 分层外观，原 simple 外观成为唯一默认样式；删除实例及 `ConfigProvider.components.DataTable` 中的旧属性。旧 JavaScript 参数会被忽略。需要行间细线时设置 `striped={false}`。
- Badge 的 `children` 改为必填，不再渲染独立角标；将计数或圆点角标附着到实际内容，独立状态文字可使用 Tag。
- Tag 移除 `dot` 和 `variant="outline"`；删除 `dot`，将描边外观改为 `soft` 或 `solid`。默认颜色由主题色改为中性灰底黑字，预设颜色为 `success` / `info` / `warning` / `danger`，也支持自定义颜色。旧 `color="primary"` 按默认灰色处理，`error` 兼容映射到 `danger`。soft 预设文字使用语义基色，solid 默认使用白字；CheckableTag 与 TagGroup 未选中时使用中性 soft，选中时使用主题色 solid。
- 默认中性基色从 `#707070` 改为 `#6c737e`，共享文字、表面、边框与中性反馈随色阶调整；成功、危险、警告基色分别改为 `#52c41a`、`#ff4d4f`、`#faad14`。显式主题覆盖继续优先；需要旧配色时通过 `theme.tokens` 设置 `neutralColor: '#707070'`、`successColor: '#1e964f'`、`dangerColor: '#dd3f2e'`、`warningColor: '#d38b11'`。
- Menu 三种外观的菜单项默认字重统一为 500。默认 primary 外观的普通未选中一级文字使用正文色，子菜单普通未选中文字使用次要文字色；显式组件颜色覆盖继续优先。内联子菜单铺满可用宽度并移除层级竖线，二级内容起点与有图标的一级项文字对齐，更深层级继续缩进。

## 0.12.0 - 2026-10-31

### 新增与改进

- DataTable 普通表格未指定列宽时按内容布局；显式尺寸、固定列、拖拽调宽和虚拟滚动使用确定的列宽布局。新增 `meta.flex`，按权重分配剩余空间并遵守 `minSize` / `maxSize`；手动调宽后保留实际宽度，重置后恢复弹性分配。
- Menu 默认使用主题色外观，选中与悬停文字直接使用主题基色，选中背景减淡为 8% 主题色。
- ColorPicker 色值输入复用组件库内部 Input，统一圆角、尺寸、焦点和校验反馈；修复文档站右上角主题颜色选择器的色块居中与触发器对齐。
- 同步中英文列宽示例、组件文档、API 和行为测试。

### 迁移说明

- DataTable 不再默认给每列分配 150px，也不再让最后一个未固定列吸收全部空余。显式 `size`、宽度边界、列宽状态、固定列、拖拽调宽与虚拟滚动会启用确定的尺寸布局；固定或已指定宽度的列保留尺寸，其余列共享剩余空间。需要旧版基础列宽时配置 `options.defaultColumn.size: 150`，并给需要填充空间的列设置 `meta.flex`。弹性列忽略 `size`，但仍遵守 `minSize` / `maxSize`；固定列与手动调宽的列忽略弹性权重。全部列固定或达到最大宽度时允许右侧留白。
- Menu 默认 `variant` 从 `raised` 改为 `primary`；需要原有外观时显式设置 `variant="raised"` 或 `ConfigProvider.components.Menu.variant`。主题色外观的文字不再使用调整深浅后的 `primary-ink`，选中背景由 10% 减淡为 8%。
- ColorPicker 色值输入的尺寸和圆角跟随 Input；ColorPicker 独立样式入口同时包含 Input 样式。

## 0.11.0 - 2026-10-31

### 新增与改进

- Form 与 FormField 新增 `controlAlign` 和 `settingsControlWidth`，支持统一配置或逐字段覆盖 settings 布局的控件对齐方式与列宽。
- 更新中英文 Form 设置布局示例与 API 说明，精简 DataTable 使用文档。

### 迁移说明

- `Form layout="settings"` 默认在 `clamp(200px, 40%, 280px)` 的右侧控件列中左对齐控件。需要原有右对齐效果时设置 `controlAlign="right"`，通过 `settingsControlWidth` 调整列宽；两项均支持 FormField 单独覆盖。标签与说明改为和控件顶部对齐，只有标签配单行控件时仍保持视觉垂直居中。

## 0.10.1 - 2026-10-31

### 新增与改进

- 图片能力收敛为 `useImagePreview().preview(images, options)` 与 `ImagePreviewProvider` 命令式服务，并改为不依赖第三方引擎的预览实现。新增首尾循环、键盘缩放与切换、1:1、旋转、双向翻转、触摸手势、窗口化缩略图和可选下载，同时保留区域配置、焦点返回与 FileList 内部预览。
- 重新整理 Modal、Drawer 与 Confirm 的内容面、标题、图标、留白、分隔线和关闭按钮；Modal 使用更紧凑的 medium 圆角与默认分隔线，Drawer 不再嵌套卡片内容面，Confirm 默认展示信息图标。
- DataTable 简洁模式使用直角内容面表头、14px 区域基础字号与默认斑马纹；精简内置布局、工具栏、搜索、列显隐和拖动 API，应用继续通过 TanStack 状态组合这些业务控件。
- DatePicker 与 DateRangePicker 的浮层恢复普通内容面，只有日期时间区间展示符合 Tabs 语义的端点切换；其他日期粒度和纯时间区间不再显示无用切换。
- 调整 Card 边框、标题颜色和纯封面布局，降低 Alert 中性底色强度，并让 Progress 分段共享整条轨道的外侧圆角。同步双语文档、示例、区域默认参数、类型测试和结构化 API / AI 导出。

### 迁移说明

- `Menu variant="default"` 重命名为 `variant="neutral"`，包括 `ConfigProvider.components.Menu.variant`；不保留旧名称，默认外观仍为 `raised`。
- `Modal` 与 `Drawer` 移除 `variant` 及卡片外观，删除实例和区域配置中的 `plain` / `card`。Modal 的 `divided` 默认改为 `true`，footer 不再自动为直接子元素添加间距；自定义按钮组请用 `Space` 等布局组件。Modal 默认圆角、标题、图标和留白也有调整，显式参数仍优先。
- `Confirm.type` 默认由 `default` 改为 `info`；需要无图标外观时设置 `type="default"` 或 `icon={null}`。
- DatePicker 与 DateRangePicker（包括时间和日期时间模式）的 `panelVariant` 默认由 `card` 改为 `plain`；需要原分层外观时显式设置 `panelVariant="card"`。日期时间区间端点切换由 `aria-pressed` 按钮改为 `tab` / `aria-selected`。
- `DataTable variant="simple"` 默认展示斑马纹并遵守 `striped`；设置 `striped={false}` 恢复细行分隔线。简洁模式继续忽略 `columnDividers`。
- DataTable 移除 `DataTable.Search`、`ColumnVisibility`、行列拖动、`Toolbar` / `Content` / `Footer` / `Pagination` 复合部件及对应类型、导出和区域配置；移除 `layout` / `children`、`bordered`、`selectAllMode`、`columnReordering`、`onRowReorder` 与 hook 的 `pagination` 别名。使用根 `toolbar` / `pagination`、`columnDividers`、`localPagination` 和应用自己的 TanStack 状态替代。
- DataTable 统一导出 `DataTableProps<T>`，移除 `DataTableInstanceProps<T>` 与 `DataTableDataProps<T>`。实例接入的窄类型可用 `Extract<DataTableProps<T>, { table: TanStackTable<T> }>`；`localPagination` 不能与已创建的 `table` 一起传入。
- 移除 `Image`、`ImagePreview`、`ImagePreviewGroup` 及其 Props 和 `ConfigProvider.components.Image` / `ImagePreviewGroup`。页面图片改用原生 `img`，预览使用 `useImagePreview().preview()`；`components.ImagePreview` 继续配置命令式服务。
- 默认 Card 外框变浅，纯 `cover` 不再产生空 body；默认 Card / CardTitle 浅色标题改为纯黑色，分层 Card 和显式颜色覆盖不变。Progress 的 `segments` 改为内部直角连接，`steps` 不变。

## 0.10.0 - 2026-10-27

### 改进与修复

- Form 水平布局默认使用 112px 标签宽度，首屏无需等待标签测量；可通过 `Form.labelWidth` 统一调整，或通过 `FormField.labelWidth` 单独覆盖。

### 迁移说明

- `Form.labelWidth` 不再支持 `'auto'` 或按最长标签自动调整。删除原来的 `labelWidth="auto"` 以使用默认宽度，或改为数字指定像素宽度；`ConfigProvider.components.Form.labelWidth` 同样只接受数字。
- 默认水平表单的标签列宽和控件起始位置会变化，较长的标签会在指定宽度内换行。纵向、设置布局及窄屏堆叠规则不变。

## 0.9.0 - 2026-10-27

### 新增

- DatePicker 与 DateRangePicker 统一提供日期、日期时间和纯时间模式，支持分段输入、键盘步进、时间上下界、开放区间与确认草稿；原有日期模式继续可用。
- Image 新增 `useImagePreview().preview(images, options)` 与独立的 ImagePreviewProvider，ConfigProvider 自动提供预览服务，图片实现与样式按需加载。关闭函数幂等，调用组件卸载时关闭所属预览；同一 Provider 同时展示一组图片。
- Card 新增 `variant="layered"` 与 `selected`，Menu 提供 `default` / `raised` / `primary` 外观，Dropdown 新增 `size="sm | md | lg"`，Scrollbar 新增 `size` 与 `persistent`。
- 中英文组件文档统一为简介、完整基础用法、独立示例和主组件优先的 API。新增“界面设计与组合”指南，集中说明页面组合、字号字重、间距、密度、尺寸与主题颜色角色，不要求复制固定色板。
- Leaf UI Skill 1.1.1 提供精确版本的结构化组件查询：默认返回完整基础用法、API 和示例索引，重复 `--examples` 可一次查询多个完整示例；`--guide design-standards` 返回同版指南原文。查询仅依赖 Node.js，不预下载所有版本，也不回退到 latest。

### 改进与修复

- 统一按钮、字段、选项与内容表面的共享视觉配方，保持中性反馈和稳定的交互几何。AutoComplete、Cascader、TreeSelect、ColorPicker、Textarea、Mentions、InputNumber 聚焦或展开时采用与 Select 一致的主题色边框，无额外外圈；错误、警告、禁用和显式覆盖仍优先。
- 重写 Calendar 的完整月历、年视图和紧凑布局；日期时间弹层采用单日历配时间列，纯日历区间保留双日历。时间行采用中性悬停与勾选、小号常驻滚动条；“今天”“当前时间”和清空端点使用小号描边按钮，“确定”保留实底。
- 重整 FileList 的紧凑清单、文件类型回退、图片卡片和状态底栏，保留安全媒体 / 文档 URL 检查；Transfer 改为中性底板和内缩内容面。修复 card Drawer 横向越界、图库导航到边界后失焦导致 Escape 无效、表格列宽拖动柄无法命中，以及窄屏远程错误反馈被裁切。
- DataTable 两侧固定列总宽度超过滚动视口时，临时跟随横向滚动以保持列与拖柄可达；空间恢复后自动固定，不改变应用的 `columnPinning` 状态。
- Image 的空图和失败占位按空间显示图标 / 提示；加载中、失败和无图片时不触发预览。预览增加双向旋转、原始像素 1:1、最高 20 倍原始尺寸缩放、百分比恢复适应窗口和可操作的缩略图滚动，顶部只显示图片计数。
- ColorPicker 使用分段 Tabs 切换格式，修复色标焦点裁切和角度字段溢出；文字 / 色块按起始侧对齐，文字格式具有稳定默认宽度。Pagination 内部操作复用按钮控件；Carousel 箭头取消缩放、描边和阴影，并相对内容视口居中。
- AvatarGroup 的文字头像按顺序循环使用五组浅底 / 可读文字角色，独立 Avatar、图片、默认图标和 +N 保持原配色。同步双语示例、AI 文档导出、设计 token、SVG 与 Figma 插件资源。

### 迁移说明

- 本次 `0.x` 次版本包含公共 API、默认行为和外观变化，请按实际使用范围迁移。
- 移除 AppBar、Toolbar、BottomNavigation、CommandPalette 及其类型、ConfigProvider 默认参数、组件和样式子路径。页面结构使用 Layout / Flex / Menu / Button 等组合；命令面板在应用层实现或接入专用方案。
- Button 外观为 `solid` / `outline` / `text` / `link`，默认从 `solid` 改为 `outline`，移除 `soft`；次要操作可省略 variant，原无边框操作改用 `text`。SplitButton、FloatButton 和按钮属性插槽沿用此公共类型。
- Tag 移除 `solid`，保留 `soft` / `outline`，默认使用主题色，显式 `color="default"` 也映射到主题色。新增默认开启的 6px 圆点，纯文字设置 `dot={false}`；CheckableTag / TagGroup 未选中为 outline、选中为 soft。三者移除 `bold`，字重使用区域 fontWeight（默认 500），圆角使用 small；需要其他字重时显式设置样式。
- Badge 移除 `status` / `text`。状态文案改用 Tag，角标使用 `count` 或 `dot` 配合 `color`。CheckboxGroup 移除 `minCount` / `maxCount`，数量限制由受控 `value/onChange` 和业务表单校验负责。
- `FeedbackType` 使用 `danger` 替代 `error`；兼容旧输入时使用 `FeedbackTypeInput`。反馈组件仍接受旧 `error` 输入，但归一为 danger 并输出对应 DOM 类名；依赖 `--error` 类的样式 / 测试需迁移。Form 校验、Progress 和 Steps 的错误状态名仍为 `error`。
- Card 移除 `divided`，用间距组织各区；默认仍为 default，分层需显式设置 `variant="layered"`，该模式不展示 description。Menu 只保留纵向布局，移除横向 / inline 用法，默认外观从 default 改为 raised；需要平面外观显式设置 `variant="default"`，折叠子菜单同步使用浮起外观。
- Tabs 只保留顶部 / 底部布局，移除左右纵向标签；溢出使用两侧描边箭头。`type="card"` 改为无外轨的浅灰选中面；需要灰色轨道和内容面滑块时使用 `type="segmented"`。
- Modal 与 Drawer 的 `divided` 默认从 true 改为 false，Drawer 默认 `variant="card"`；需要分割线时显式传 divided。Modal、Drawer 与 Confirm 默认不再模糊遮罩，使用 `<ConfigProvider maskBlur>` 恢复。
- DataTable 移除 `stickyHeader`（表头始终固定）与 `caption`，旧 JS 传值被忽略；`bordered` 为弃用别名，改用 `columnDividers`。默认分层、斑马纹、无列分割线；`striped={false}` 显示行分割线。快捷数据模式和 useDataTable 默认关闭排序，需要显式 `options.enableSorting: true`；列级可关闭，manualSorting 不隐式开启排序，受控排序仍需 state.sorting / onSortingChange。直接传入的 TanStack 实例保持自身配置。
- 移除 TimePicker、DateTimePicker、TimeRangePicker 及其类型、区域默认参数、独立组件和样式入口，分别改用 `<DatePicker picker="time" />`、`<DatePicker picker="datetime" />`、`<DateRangePicker picker="time" />`。纯时间值仍为字符串，日期 / 日期时间仍为 Date；移除 multiple、maxCount 和 MultipleDatePickerProps，不再接受多日期数组，区间使用 DateRangePicker。
- 日期 / 时间输入改为分段：数字输满自动换段，Tab / 空格下一段、Shift + Tab 上一段，左右切段、上下步进，末段 Tab / 首段 Shift + Tab 离开字段；Alt + 下键进入面板。Backspace / Delete 清空当前段，全选删除直接清空已提交值。原生输入和输入法按段分配数字并保留选区；函数型或无 token 的 format 保留文本输入。
- 有效输入实时同步浮层而不提前提交其它草稿；无效、未完成、越界或业务禁用草稿离开整个选择器时取消并恢复已提交值，不触发 onChange，Enter 失败仍可继续修正。纯时间默认在外部点击 / Tab 离开时提交有效草稿，needConfirm 时仅确定 / Enter 提交；日期时间默认 needConfirm=true，外部关闭放弃草稿。Escape 始终放弃（全选删除除外），日历区间默认选完终点提交；inputReadOnly 只禁止字段输入，不禁止面板编辑。
- 纯时间新增含边界的 minTime / maxTime（HH:mm[:ss]），minuteStep 默认 5 改为 1；日期时间区间新增 defaultTime，默认 `['00:00:00', '23:59:59']`。日期时间 showSeconds 默认 true 改为 false，关闭时 Date 秒为 0，显示 / FormData 不含秒。datetime 区间先选开始端再选结束端；所有模式 panelVariant 默认 plain 改为 card，需要普通面板显式设置 plain。
- 日期解析新增 `/`、`.`、YYYYMMDD、年月日、季度、周和全角字符等输入，时间接受 `9:30`、`930`、`14时5分`；不存在的日期仍拒绝。weekStartsOn 现在也决定周值起始日，周编号仍按 ISO；设为 0 时周值是周日。区间悬停类名改为 `leaf-date-picker__day--preview`，不再添加 selected 类。
- 独立字段默认宽度从 100% 改为 240px（Input、InputNumber、InputSearch、Select、AutoComplete、Cascader、TreeSelect、单值日期 / 时间）；日期区间 300px、日期时间区间 380px，显示秒 / 时段为 440px；长格式单值日期时间 280px，长格式时间区间 300px。最大宽度始终受容器约束，FormField 内仍铺满，Textarea 仍为 100%；需要独立铺满时设置 `style.width='100%'`。ColorPicker 文字格式默认 HEX 144px、RGB 272px、HSL 296px、渐变 160px，实例 width 优先。
- 默认宽松控件高度 30 / 36 / 42px 改为 28 / 34 / 40px，紧凑为 24 / 30 / 36px；需要原尺寸可设置 theme.controlHeight。默认正文行高由 1.6 倍改为 20px，小 / 大号为 13px/18px 与 16px/22px；lineHeight 数字在 (0,4] 仍表示倍数，其余按像素，字符串按 CSS 长度。
- fontWeight 与 headingWeight 只接受 400 / 500 / 700，将 600 改为普通标签 500 或强标题 700。普通组件标题使用 fontWeight；Card / CardTitle 标题为 14/20、16/22、18/24px，small / default 使用 500，大号使用 headingWeight。标签最小 12px、步骤指示至少 24px（大号 28px）。基础圆角 10px 改为 8px，small / medium / large 为基础的 0.5 / 1.5 / 2 倍。
- 默认 Card 新增 shadow-xs，分层 Card / DataTable 只在内层用 shadow-sm，浮层用 shadow-md；Button 水平内边距按实际高度 ×0.42 派生，显式组件内边距优先。Form 默认间距 comfortable 24→16px、compact 16→12px，自动标签宽度上限为 40%；需要原布局时显式设置 gap / labelWidth。
- 颜色改用浅深外观共享的基色及用途角色。实底 on-* 前景统一默认白色，不再自动选黑白；很浅的自定义底色应显式配置 `tokens.onPrimaryColor` / onSuccessColor / onDangerColor / onWarningColor / onInfoColor。需要派生颜色时更新 ConfigProvider 的 JS 配置，DOM style / class 改变不再触发 JS 重算；CSS 表达式继续按 CSS 使用。
- 移除未消费的百分比颜色变量，按用途将旧 `*-surface-*` / `*-text-*` / `*-border-*` 替换为 `*-soft` / `*-ink` / `*-border`；中性结构使用 text-subtle、surface-raised、border-hover、divider 等对应角色。这些不是像素等价别名。中性色保留 100..900，显式语义色带使用 light-3/7/9 与 dark-1/3/7/9；同步迁移自定义 CSS、Tailwind 和设计资源，不在页面复制默认色值。
- 依赖内部 DOM 的样式需检查：Calendar 改为 `leaf-calendar-view__*`，选中状态为 gridcell 的 aria-selected，不再输出旧日期单元格类 / aria-pressed；FileList 状态移入 meta 并增加 main / footer / empty-icon；Transfer 增加 body；Pagination 按钮增加内部内容包装；Carousel 箭头移入 viewport。ColorPicker 格式按钮变为 role=tab / aria-selected，旧 aria-pressed 选择器需迁移。公开属性不受这些 DOM 变更影响。
- Scrollbar 的 persistent 默认 false，开启后轨道常驻并独占空间；scrollbar="always" 仍为覆盖式，hidden 不留空间。时间列使用 sm / persistent。Confirm 语义图标不再有背景底座，放在粗体标题旁，无标题时放在正文旁。

## 0.8.1 - 2026-10-20

### 改进

- 表格表头文字加粗并略微减淡，带边框表格的表头改用白色表面（深色主题跟随深色表面），底部分割线统一为 1px。
- 斑马纹从第一行开始，排序图标紧跟表头文字。

## 0.8.0 - 2026-10-20

### 新增

- 新增独立的 `CardTitle` / `CardTitleProps`，可在卡片外复用 Card 的标题样式。`size` 控制视觉尺寸，`level` 控制 h1–h6 语义层级；支持原生属性、ref 和 `ConfigProvider.components.CardTitle` 区域默认参数。Card 内部标题继续跟随卡片尺寸。
- Statistic 新增 `animation`、`initialValue` 和 `duration`，默认从 0 开始进行 1000ms 数值动画，后续变化从当前显示值继续。支持自定义格式、加载结束后启动、区域动效速度与减少动态效果偏好；服务端输出目标值，辅助技术在动画期间读取目标值。Countdown 保持即时更新。
- Tag、CheckableTag 和 TagGroup 新增 `bold`，支持实例配置与区域默认参数，默认使用主题 `headingWeight` 加粗，设置 `bold={false}` 使用常规字重。

### 改进与修复

- DataTable 普通分组行展开与收起使用高度过渡，保留子行控件及其状态，并维护可见行的斑马纹位置。虚拟表格、大型表格及关闭动效时直接切换。
- 调整 DataTable 外观：默认无边框并开启斑马纹；无边框模式去除外框圆角和表头灰底，保留 2px 表头分割线；有边框模式显示圆角外框和列分隔线。斑马纹模式隐藏行间细线，普通行与条纹行悬停时均使用轻微主色反馈。
- Menu 仅为可导航的叶子项显示选中状态和 `aria-current`；父级菜单保持独立的展开反馈。统一横向、侧栏与折叠菜单的悬停和按下反馈，调整子菜单缩进、文字层级与行高。
- Card 标题默认使用主题标题字重；Tag 圆角跟随区域基础圆角。卡片式 Tabs 的浅色选中面使用白色，深色继续使用抬升表面。
- 同步中英文组件说明、示例、区域默认参数参考、包入口和 AI API 导出，表格文档统一使用 DataTable。

### 迁移说明

- 本次 `0.x` 次版本包含公共 API 和默认外观变化，升级前请检查以下项目。
- 移除公开的组合式 `Table`、`TableBody`、`TableCaption`、`TableCell`、`TableColumnHeader`、`TableEmpty`、`TableError`、`TableFooter`、`TableHeader`、`TableLoading`、`TableRow` 及其类型。使用 DataTable 的 `data + columns + rowKey` 模式，或传入自己的 TanStack Table 实例；仅需静态表格时可使用原生表格元素。
- `@ifhover/leaf-ui/table` 现在导出 DataTable 及其组合部件和类型；使用前安装 `@tanstack/react-table@^8.21.3`。原有 `@ifhover/leaf-ui/table/tanstack` 入口继续可用。DataTable 不从根入口导出；`@ifhover/leaf-ui/table/style.css` 现在提供 DataTable 样式。
- 将 `TableRowProps` / `TableCellProps` 替换为从表格子路径导入的 `DataTableRowProps` / `DataTableCellProps`，分别用于 `getRowProps` / `getCellProps`。移除 `ConfigProvider.components` 中的全部 `Table*` 默认参数；表格展示参数改用 `components.DataTable`，行与单元格属性通过相应回调设置。
- DataTable 的 `striped` 默认值由 `false` 改为 `true`；设置 `striped={false}` 关闭斑马纹并显示行间细线。Statistic 默认执行数值动画，设置 `animation={false}` 或 `duration={0}` 立即展示目标值。Tag 默认加粗且采用基础圆角（默认 10px）；设置 `bold={false}` 使用常规字重，圆角可通过 `theme.components.Tag.borderRadius` 显式配置。

## 0.7.0 - 2026-10-19

### 新增

- Form 新增 `layout="settings"`：左侧显示标签与说明，右侧控件保持自然宽度，字段之间显示分隔线，窄屏自动上下排列。FormField 新增独立的 `description` 和 `layout`，可用 `layout="vertical"` 为文本域等宽控件保留整行空间；说明与帮助 / 错误分别关联到控件。
- 新增 `MenuGroup` / `MenuGroupProps`，可为菜单或自定义侧栏内容提供带可访问名称的标题分组，支持区域默认参数、原生属性与 ref。Menu 的数据分组支持 ReactNode 标题，方向键跨组导航并跳过禁用项。
- 主题新增全局 `borderWidth`、`controlShadow`、`surfaceShadow`，以及组件描边宽度和 `hover` / `active` / `focus` / `disabled` 状态的文字、背景、描边与阴影覆盖。嵌套状态按字段合并，焦点轮廓继续保留。
- Tabs 新增 `block`，支持标签等宽铺满；`TabItem.children` 变为可选，省略时只显示标签栏。AutoComplete、Cascader、Mentions 新增 `popupWidth` / `popupMaxWidth`，与 Select、TreeSelect 共用等宽、内容宽度及指定宽度规则。

### 改进与修复

- 重整横向 Menu 与折叠侧栏的导航浮层，统一标题、分组、分隔线和选中反馈。折叠侧栏向侧面展开，空间不足时回退到下方；支持 RTL，当前页面与父级保持高亮，修复分组内子菜单的方向键进入与返回。
- 深色主题保留显式主色的实心填充，按用途派生可读的文字、选中指示、焦点与必要边界；实心主色上的文字自动选择黑白色。修复 CSS 颜色表达式解析后选中表面和标签底色变黑的问题，嵌套主题与浮层同步更新。
- 全局描边、控件阴影及内容面阴影统一作用于相关组件，粗描边计入控件和浮层几何。修复 Portal 中默认主题重置后重新继承外层阴影，以及悬停状态遮盖按下反馈的问题。
- 将更多内部滚动区域接入 Scrollbar，包括 Tabs、Tree、VirtualList、Textarea、侧栏、抽屉和命令面板等；保留原有语义、焦点及原生文本域的选择与缩放行为。
- 卡片式 Tabs 使用统一的 3px 内边距和间距、灰底与浮起选中块，按下保持尺寸。柔和按钮使用中性浅底，危险状态使用淡红底和红色文字；改善 Steps 连线、Avatar 单圈边缘及 Table 表头分隔与行悬停层次。
- 更新双语文档导航、搜索和窄屏抽屉，改善语言切换后的页面与锚点保留、源码展开及复制体验。主题指南提供默认、插画、Windows XP、Material 和拟物五种可复制配置，设计 token 与 Figma 资源同步更新。

### 迁移说明

- 本次 `0.x` 次版本包含 API 与默认外观变化，升级前请检查以下项目。
- 移除 Segmented、`SegmentedProps`、`SegmentedOption` 及相关组件 / 样式子路径，改用 `Tabs type="card"`。将 `options` 改为 `items`、选项 `value` 改为 `key`、`value` / `defaultValue` 改为 `activeKey` / `defaultActiveKey`；`block` 继续用于等宽铺满。Tabs 不提交表单字段，需要原生表单提交时由应用单独维护对应字段。
- Button 移除 `variant="ghost"`，改用 `variant="soft"`；Button 的区域默认参数和相关外观类型同步调整。Pagination 等组件自己的 `ghost` 外观仍可使用。
- Select 与 TreeSelect 的浮层默认改为与控件等宽，`popupMaxWidth` 不再默认限制为 420px。需要按内容定宽时设置 `popupWidth="auto"`，此时浮层可以比控件窄；需要最大宽度时显式设置 `popupMaxWidth`，所有模式仍受视口限制。

## 0.6.0 - 2026-10-16

### 新增

- `ConfigProvider.components` 为公开组件、复合组件部件及 Confirm API 提供区域默认参数。实例优先于内层、外层配置；`undefined` 继承，组件配置项的 `null` 清除继承。配置更新保留非受控值、DOM、焦点与表单语义。
- 多语言配置支持 BCP 47 语言代码、显式回退链和自定义 `translations` JSON，内置简体中文、繁体中文、英文、日文与韩文。动态文案支持 ICU 变量与复数，提供翻译类型、JSON Schema、五种语言资源及 `leaf-ui-check-translations` 检查命令。
- 新增 `Flex` 布局组件，以及 Tailwind CSS 3 preset `@ifhover/leaf-ui/tailwind` 和 Tailwind CSS 4 主题入口 `@ifhover/leaf-ui/tailwind.css`，复用区域颜色、尺寸、间距与动效变量。
- Card 新增大尺寸和内嵌 `tabs`；FileList 提供文本、图片列表和图片卡片布局；Pagination 新增 `outline` / `ghost` 外观，`showTotal` 支持直接显示本地化总数。

### 改进与修复

- 默认控件高度统一为 36px，小、大尺寸为 30px / 42px，紧凑密度以 30px 为基准；表单、日期时间面板、虚拟列表估算和卡片式 Tabs 同步尺寸规则。
- 浏览器入口自动加载共享基础样式与使用到的组件样式，无需手动导入 CSS；保留不加载 CSS 的 Node 入口与完整静态样式入口，并完善 Next.js、TanStack Start 与服务端渲染说明。
- 统一选择器的中性候选背景、多选标签换行与折叠、菜单和 Tab 圆角、卡片层次、无边框标签及分页反馈。Tabs 内容立即切换，选中指示器保留移动动效。
- 修复 FormField 校验后首次输入丢失、Tabs 选中文字未跟随主题色、TreeSelect 展开状态与选项点击、选择器重开光标和窄屏多选布局等问题。
- 修复分页快速跳转与点击其他分页操作相互覆盖、页码和每页条数重复回调的问题；内部按钮与输入控件不再被其他公开组件的区域默认参数误改为提交、只读或禁用。
- 重整中英文介绍、快速开始、主题、多语言、API 参考与基础示例；新增组件筛选、主题配色和包管理器偏好记忆，改善桌面、窄屏、深色外观与源码展开体验。

### 迁移说明

- 本次 `0.x` 次版本包含 API 与默认外观变化，升级前请检查以下项目。
- 移除 `ConfigProvider.messages`、`textMessages` 和 `LeafMessages` 类型，改用按语言代码组织的 `translations` 及 `LeafTranslation` / `LeafTranslations`。语言回退需要在 `locale` 数组中显式列出，最终回退到内置英文。
- 移除 `ImageCropper`、`SignaturePad`、相关类型及组件与样式子路径。需要图片裁剪或签名时，在应用中接入相应专用依赖。
- Card 移除 `hoverable`；Tag 移除 `variant="outline"`，改用默认的 `soft` 或 `solid`。Pagination 默认使用带边框的按钮，原来的无边框外观可设置 `variant="ghost"`。
- 如需保留 0.5.0 的基础控件高度，在 `ConfigProvider` 中设置 `theme={{ controlHeight: 40 }}`；需要自行管理 SSR 样式时继续使用 `@ifhover/leaf-ui/styles/all.css`。

## 0.5.0 - 2026-10-12

### 新增

- npm 包迁移为 `@ifhover/leaf-ui`，与 GitHub 维护账号统一。旧包的历史版本与文档快照继续保留，版本菜单和 AI Skill 按实际安装的包名与版本查询文档。
- 新增 `Table` 组合式表格和可选的 `DataTable` 适配器，支持排序、筛选、选择、分页、固定列、列宽调整、分组、展开、编辑、虚拟行及行列排序。适配器从 `@ifhover/leaf-ui/table/tanstack` 导入，需要单独安装 `@tanstack/react-table`。
- 新增 `Scrollbar`，提供不占用内容宽度的悬浮滚动条、拖动与键盘控制；Table、Modal、Cascader 和 ScrollArea 共用该实现。
- Button 新增 `variant="link"`；Checkbox、Radio 及其分组新增卡片和列表外观，支持说明、图标与补充内容。Card、Modal 和 Drawer 新增副标题与分区配置。
- Progress 新增默认开启的 `active` 流光效果，仅在未完成的线形进度范围内播放，支持关闭和减少动态效果。

### 改进与修复

- 统一控件默认高度为 40px，小、大尺寸为 34px / 46px；按钮内边距随高度派生，下拉选项与表单间距同步调整。内容卡片采用平整表面和基础圆角，弹窗保留更大的外层圆角。
- 按钮点击改为外缘波纹，悬停与按下平滑变色；文字和链接按钮不显示波纹。统一明亮警告色、弹窗分区、紧凑页脚、Confirm 正文图标以及 Alert 与 Result 的对齐。
- 根入口 ESM 具名导入支持随组件加载所需样式，已验证 Vite 与 Rspack 生产构建；根入口和子路径共用组件及上下文，Node 默认入口保持无 CSS 的服务端渲染。
- 修复下拉选中与悬停背景切换、级联展开短暂溢出、角标错位和偏外、表格窄容器滚动与页面滚动衔接等问题；表格默认固定表头，限制高度时在表体内滚动。
- 重整双语文档、首页、侧栏和示例布局；代码示例只展示当前演示所需源码，移除文档专用语言参数，展开与收起增加短过渡和渐变遮罩。快速开始合并安装与基础用法。

### 升级说明

- 安装 `@ifhover/leaf-ui`，将应用中的 `@sudden3/leaf-ui` 导入改为新包名，包括 CSS 路径。首次新作用域版本为 0.5.0，旧作用域停留在 0.4.2。
- 在应用入口导入一次 `@ifhover/leaf-ui/styles.css`，提供主题、公共浮层和 Confirm / Message / Notification / LoadingBar 服务样式；此入口不再包含整库 CSS。需要完整静态样式时使用 `@ifhover/leaf-ui/styles/all.css`。CommonJS 或不能裁剪根入口 CSS 的构建器仍可使用组件子路径。
- Button 移除 `soft` 外观，改用 `outline`；需要保留较矮的控件可通过 `ConfigProvider` 设置 `theme.controlHeight`。
- Confirm 仅保留 `useConfirm().confirm(options)` 调用，移除受控 `Confirm` 组件与 `ConfirmProps`，不再继承 Modal 的完整配置。需要复杂正文、自定义页脚或受控显示时使用 Modal；危险确认通过 `type="danger"` 设置。
- 移除独立的 `Sortable`、`List` / `ListItem` 和 `OrgChart`，以及相关类型和子路径。列表展示使用原生布局；Tabs、Tree 和 DataTable 自身的排序能力保留。

## 0.4.2 - 2026-10-08

### 修复

- 统一紧贴容器的嵌套圆角：Select、AutoComplete、Mentions、Dropdown 等浮层选项根据外框圆角、内边距和边框自动计算内部圆角；默认选项从 6px 调整为 9px，使内外轮廓更协调。
- 同步菜单、卡片式 Tabs、Segmented、ColorPicker 格式切换及移动高亮背景的圆角；Cascader、TreeSelect 和 TimePicker 计入实际额外留白，独立控件保留各自的语义圆角。
- 修复 Dropdown 自定义内边距后高亮背景与选项边缘错位的问题，支持不等距内边距、RTL、直角主题、嵌套主题与浮层打开时的动态主题更新。

### 主题配置

- 可通过 `theme.components.Floating` 的 `borderRadius` 和 `padding` 统一调整浮层，`Dropdown` 的局部配置优先；组件内边距支持数字、CSS 长度和 1–4 值简写。已有组件属性保持兼容，无需修改业务调用。

## 0.4.1 - 2026-10-07

### 修复

- 恢复 `Button` 以中心为原点的轻微按压缩放，适用于各外观、按钮组和应用导航中的按钮；松开或移出后平滑恢复，不再产生额外位移。
- 禁用和加载状态不缩放；区域关闭动效、嵌套恢复动效、浮层与系统减少动态效果设置保持一致。

## 0.4.0 - 2026-10-07

统一组件视觉与交互，新增全局密度配置，改善主题色兼容性，并补充完整业务示例、设计资源与可访问性指南。

### 新增

- `ConfigProvider` 新增 `density="comfortable" | "compact"`，支持嵌套继承与覆盖，浮层沿用所在区域的密度；显式组件尺寸和主题尺寸优先。
- `ConfigProvider` 新增 `maskBlur`，默认开启，可通过 `maskBlur={false}` 关闭弹窗、抽屉等遮罩的背景模糊。
- 新增弱化文字、抬升表面、悬停边框、轻阴影和弹性曲线等主题 token。
- 文档新增项目管理与团队设置业务示例、可访问性交互工作台、浏览器兼容性和设计规范指南。
- 提供 DTCG / Tokens Studio 设计 token、可编辑 SVG 资源，以及本地 Figma 导入插件与下载包。

### 改进

- 统一浅色与深色表面、边框、焦点、状态反馈和间距；优化 Alert、Result、文件列表、图片裁剪等组件的视觉层次。
- 使用 JavaScript 根据主题色生成派生颜色，提供静态默认色板，组件和文档样式不再依赖 CSS `color-mix()`；嵌套主题和 portal 保持同步。
- 标签页与分段选择器的指示器连续移动，折叠结构与内容高度变化更平滑；动效支持区域配置和系统减少动态效果偏好。
- 弹窗默认上下内边距调整为 20px，左右保留 24px，优化标题、表单、内容与操作按钮的间距和对齐；抽屉打开后不再回弹，遮罩背景逐渐模糊。
- 更新布局、表单、底部导航和数字输入框示例，扩大文档搜索入口，重整首页与示例预览。

### 修复

- 修复按钮按下、松开并移出时位移，以及消息图标和文字弹出后抖动的问题。
- 通知关闭按钮只占用标题行，不再挤压正文和操作区。
- 修复窄屏弹窗与时间区间布局溢出、禁用时间选项处理，以及快速关闭重开弹窗时旧异步确认结果影响新状态的问题。
- 改善嵌套浮层的焦点和键盘操作，并修复 React 18 的 inert 属性与 ref 兼容性。

### 使用提醒

- 推荐通过 `ConfigProvider` 的 `theme` / `tokens` 修改颜色，以同步更新派生变量；仅覆盖基础 CSS 颜色变量不会自动重算所有派生色。
- 需要一致的 SSR 首屏时请传入具体颜色；`var(...)` 颜色在浏览器挂载后解析并同步。
- 默认密度仍为 `comfortable`。性能敏感页面可关闭遮罩模糊；`theme={{ motion: false }}` 可关闭区域动效。
- `Slider` 默认不再显示独立数值文本；需要保留原显示方式时设置 `showValue`，悬停提示仍可通过 `tooltip` 开启。
- 可访问性与兼容性文档区分自动检查和人工验收范围，屏幕阅读器、物理设备与 Figma 实际导入仍需人工验收。

## 0.3.0 - 2026-10-05

扩展布局、导航、媒体与业务组件，完善文件上传和图片预览，并统一反馈组件的入口配置。

### 新增

- 新增 `Layout`、`Grid`、`Row`、`Col`、`Space`、`ScrollArea` 和 `Masonry`，用于页面布局与内容排列。
- 新增 `Segmented`、`Menu` 和 `BackTop`，用于视图切换、层级导航与回到顶部。
- 新增 `Descriptions`、`Image`、`ImagePreview`、`ImagePreviewGroup`、`QRCode`、`Timeline`、`VirtualList` 和 `OrgChart`。
- 新增 `Transfer`、`InputOTP`、`InputMask` 和 `TimeRangePicker`。
- 新增 `Notification`、`Popconfirm`、`ErrorBoundary`、`LoadingBar`、`InfiniteScroll` 和 `Sortable`。
- 新增 `Upload`、`FileList`、`ImageCropper` 和 `SignaturePad`；文件列表支持名称、可选大小、类型图标、下载及图片和视频预览。
- 新增按钮组与分体按钮、输入框组与搜索框、头像组、可选标签与标签组、复选框组，以及 `FormGroup`、`FormList` 和 `FormErrorSummary`。

### 改进

- `Menu` 子菜单支持展开与收起过渡，侧栏宽度随折叠状态平滑变化；收起的子项退出键盘导航，并遵循系统减少动态效果的设置。
- 图片预览优化工具栏、切换操作和缩略图列表；裁剪框支持拖动与边缘缩放，默认使用正方形容器。
- `Confirm` 由 `ConfigProvider` 自动托管，业务组件直接调用 `useConfirm()`；多个确认请求依次展示，沿用调用区域的主题与语言。
- `Select` 支持分组与创建选项；`DatePicker` 支持年份、季度、月份和周选择，以及自定义禁用日期。
- `Tree` 支持异步加载与拖拽移动；`Tabs` 支持新增与关闭；`Textarea` 支持自动调整高度与字数统计。
- 文档站更多交互使用 Leaf UI 组件，安装内容合并到“安装&快速开始”，组件总览图片不再触发放大预览。

### 修复

- 修复图片预览切换时画面抖动的问题。

### 升级说明

- `useConfirm()` 和 `useMessage()` 已移除 `contextHolder` 返回值与旧写法支持。删除相关解构和渲染，在应用入口使用一次 `ConfigProvider`，子组件分别通过 `{ confirm }` 和 `{ message }` 调用。
- 未使用 `ConfigProvider` 时，可在入口配置 `ConfirmProvider` 或 `MessageProvider`；缺少对应入口配置时，hook 会提示明确错误。
- 新增组件及其属性、数据类型均可从 `@sudden3/leaf-ui` 导入；样式入口仍为 `@sudden3/leaf-ui/styles.css`。

## 0.2.0 - 2026-10-05

扩展常用组件，统一主题配置，并简化消息提示的使用。

### 新增

- 新增 `ConfigProvider`，支持区域主题、基础尺寸、外观与中英文配置。
- 新增 `Form` 和 `FormField`，支持校验反馈、自定义标签宽度与自动对齐。
- 新增日期时间和日期区间选择器，支持多种日期粒度、手动输入与时间确认；时间选择器支持 12 小时制。
- 新增步骤条、面包屑、分页、标签页、标签、角标、头像、卡片、折叠面板、分割线、数字输入框、滑动输入条和评分。
- 新增弹窗、抽屉、确认框、下拉菜单、警告提示、消息提示、结果、加载、骨架屏、进度条、文字提示和气泡卡片。
- 新增日历、颜色选择器、树和树选择器。
- 文档支持中英文切换，补充主题定制、SSR 使用和更新记录。

### 改进

- `ConfigProvider` 自动托管消息，调用 `useMessage()` 无需渲染 `contextHolder`；不同组件共享队列，并保留各自区域的主题与语言。
- `Select` 支持多选、搜索与自定义浮层宽度，点击控件边缘也可展开。
- 日期区间选择器支持悬停预览，日期面板支持切换月份和年份。
- `Input` 支持密码显示切换，`Avatar` 支持图片与加载失败回退，`Rate` 支持按分数改变颜色。
- 全屏日历优化日期、日程与选中状态的展示。
- 弹窗、浮层与消息增加出现、关闭和位置变化的过渡；卡片与抽屉等面板优化标题、内容和底部间距。
- 组件文档补充类型表格与跳转，演示增加说明和分组。

### 修复

- 修复选择后浮层闪动、选项悬停重叠，以及日历禁用选中项文字不清晰的问题。

### 使用提醒

- 推荐通过 `ConfigProvider` 调整主题；CSS 变量用于让业务组件复用所在区域的样式。
- 在应用入口使用一次 `ConfigProvider` 或 `MessageProvider`，业务组件只需调用 `useMessage()`；原有 `contextHolder` 写法继续兼容。
- `Result` 支持空数据、成功、警告等状态；原有 `Empty` 用法继续兼容。
- 时间选择器支持手动输入，浮层中的选择在点击确定后提交；日期时间和日期区间选择器沿用该交互。

## 0.1.0 - 2026-10-03

首次发布。

- 提供 `Button`、`Input`、`Textarea`、`Checkbox`、`Radio`、`RadioGroup` 和 `Switch`。
- 提供 `Select`、`DatePicker`、`TimePicker`、`AutoComplete` 和 `Cascader`。
- 按钮支持图标、加载、禁用和危险状态；输入与选择组件支持受控值、表单提交和键盘操作。
- 提供绿色默认主题、统一尺寸、可复用的样式变量和局部浮层主题。
- 支持 React 18 / 19，提供 TypeScript 类型、ESM、CommonJS 和独立样式入口。
