# 颜色系统与组件用色规范

本文是颜色定义、组件开发和 AI 协作的强制约定。发布仍遵守 [开发流程](DEVELOPMENT-WORKFLOW.md)，整体方向见 [设计风格](DESIGN-STYLE.md)，现有视觉行为以 [设计标准](DESIGN-STANDARDS.md) 为准。新增组件前先确定用途角色，并复用现有视觉家族实现；不从色板中凭感觉挑选近似色或色阶。

## 目标与边界

- 同一种角色使用同一份默认配方；不因新增组件而新增一组全局颜色。
- 不按 HEX 相同或接近判断合并。品牌与成功、边框与分隔线等不同语义保留独立入口，默认值允许共享。
- 调色入口是 ConfigProvider 的 `theme`、`theme.tokens` 和 `theme.components`；业务 CSS 读取结果，不能承诺直接改基础 CSS 变量会重新运行派生算法。
- 本规范不授权改变既定交互：输入和选择类字段（含 Textarea、Mentions、InputNumber）聚焦或展开统一使用主题色边框；普通选项使用中性反馈，Button 实底仅按下变色，链接文字悬停变亮、按下变深，描边为无阴影纯边框并在悬停时展示浅灰背景、边框不变、按下不做额外变化（点击时的微缩反馈属于交互几何，不改变颜色角色）。

## 三层颜色架构

| 层级      | 内容                                                                                                                  | 职责                                                                                  |
| --------- | --------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| 基色输入  | `primary`、`success`、`danger`、`warning`、`info` 与 `neutral` 中性基色（`primary` 支持 `'neutral'`）                 | 表达业务和默认语义；具体 HEX 等显式基色保持原值，不能被改写或强制成某一档             |
| JS 派生层 | 内部 `generateColorShades`（7 个语义 `light-N` / `dark-N`）与 `generateColorScale`（neutral `100`–`900`）             | 作为 JS 颜色计算地基用于映射用途角色及文档/工具计算；不再作为 44 个无消费变量写入 CSS |
| 用途映射  | 文字、表面、边框、选项反馈、`soft`、`border`、`ink`、`on-*` 和实际消费的交互角色（51 个全局 CSS 变量 + 6 个光学配方） | 由 `resolveColorRoles` / `deriveColors` 统一选档输出；组件只消费这些有效角色          |

五种语义基色在浅深模式保持相同原值（`primaryColor: 'neutral'` 例外：随明暗外观在 `#0d0d0d` / `#f5f5f5` 间自动切换，且 `on-primary` 对应反转为 `#ffffff` / `#0d0d0d`），独立于彼此。内部 `generateColorShades` 使用 `light-3`、`light-7`、`light-9`、`dark-1`、`dark-3`、`dark-7`、`dark-9` 七档（数字表示白色或黑色的 sRGB 混色占比，单位 10%）；中性色带由 `color-scale.ts` 按固定 OKLCH 明度序列（`100: 0.97` 至 `900: 0.16`）生成，默认中性基色为纯灰色 `#707070`，可通过 `neutralColor` 修改。`generateColorScale`、`neutralColorScale` 与 `generateColorShades` 继续从 JS 包导出供应用按需计算，但全局 CSS 与 Tailwind 不再生成零消费的 `neutral-100..900` 与 `<family>-light-N/-dark-N` 变量。

`resolveColorRoles(appearance, overrides)` 返回 `{ values, sources }`，统一生成共享用途角色并记录覆盖来源。颜色派生只随 ConfigProvider 的 JS 配置更新；不通过 DOM 属性、computed color、canvas 探针或媒体查询推断输入，也不在 hydration 后重写色板。应用可以用 `useSystemAppearance()` 获取系统偏好，再把结果传给 ConfigProvider；这是 JS 输入，不是颜色引擎监听 DOM。Portal 复制区域 CSS 变量以传递主题，不重新解析或派生颜色。CSS 颜色表达式保持表达式形式，需要确定数值的计算应由应用传入具体颜色。`deriveColors` 仅额外输出仍有真实消费者的 6 个光学配方（`primary-alpha-20/4`、`surface-alpha-55/90`、`text-subtle-alpha-9`、`warning-alpha-16`），不再保留零消费百分比矩阵或未使用别名。

### 当前可复用角色

以下是当前实际输出且存在消费者的全局角色集合（对应契约基线 51 个 `globalTokens` 与 6 个光学配方），不是要求恢复零消费 token 的模板。调整全局角色集合必须更新本表与契约基线，并通过新增准入；不能在组件中创造同义的全局变量。

| 用途               | 现有入口                                                                                                                                                  |
| ------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 基色输入           | `--leaf-color-primary`、`--leaf-color-success`、`--leaf-color-danger`、`--leaf-color-warning`、`--leaf-color-info`、`--leaf-color-neutral`                |
| 文字层级           | `--leaf-color-text`、`--leaf-color-text-muted`、`--leaf-color-text-subtle`                                                                                |
| 内容表面           | `--leaf-color-surface`、`--leaf-color-surface-muted`、`--leaf-color-surface-raised`                                                                       |
| 结构边界           | `--leaf-color-border`、`--leaf-color-border-hover`、`--leaf-color-divider`                                                                                |
| 语义用途映射       | `--leaf-color-<family>-soft`、`-soft-hover`（所有语义）；`--leaf-color-{primary,danger,warning}-border`；`--leaf-color-{success,danger,warning,info}-ink` |
| 实色前景           | `--leaf-color-on-primary`、`--leaf-color-on-success`、`--leaf-color-on-danger`、`--leaf-color-on-warning`、`--leaf-color-on-info`                         |
| 动作交互           | `--leaf-color-primary-hover`、`--leaf-color-primary-active`、`--leaf-color-danger-hover`、`--leaf-color-danger-active`                                    |
| 链接文字反馈       | `--leaf-color-primary-link-hover` / `-link-active`                                                                                                        |
| 普通选项反馈       | `--leaf-color-option-hover`；不为每个列表再建 selected / hover 近似色                                                                                     |
| 显式焦点与局部配方 | `--leaf-color-focus`（可选显式焦点覆盖入口）；`field` 配方内部的 `--leaf-field-rest-border`、`--leaf-field-color`、`--leaf-field-background`              |

`--leaf-color-primary-soft` 及同类 `*-soft` 角色始终由用途映射生成；`primarySoftColor` 等只是显式覆盖入口，不是唯一来源。`--leaf-color-danger-hover` 现服务实底危险按钮的悬停状态；此前无真实内置组件消费的 `*-soft-active`、`success/info-border`、`danger-link-hover` / `-link-active`、`primary-indicator`、`primary-focus`、`primary-fill-border`、`primary-ink` / `-ink-hover` / `-ink-active` 以及 44 个阶梯/明暗 CSS 变量已随 `0.18.0` 精简策略移除。`--leaf-color-focus` 是显式覆盖入口，不代表所有组件必须采用同一种焦点外观。

### 角色映射与选阶

- 中性文字、表面、边框和选项反馈共用中性色阶；显式不透明 surface 按实际亮暗选择配套文字与边界，未指定 surface 时按 appearance 选择（默认浅色 `text` `#0d0d0d` / `text-muted` `#6c6c6c` / `surface-muted` `#f5f5f5` / `border` `#e5e5e5` / `divider` `#eaeaea`；深色 `text` `#f5f5f5` / `text-muted` `#a1a1a1` / `surface` `#0d0d0d` / `surface-muted` `#262626` / `border` `#262626` / `divider` `#212121`）。显式文字和其他角色覆盖仍优先。
- `primaryColor: 'neutral'` 时，主色角色自动随明暗外观适配高对比黑白灰：浅色输出 `primary: #0d0d0d` / `on-primary: #ffffff`，深色输出 `primary: #f5f5f5` / `on-primary: #0d0d0d`（主要按钮与 `Checkbox`、`Radio`、`Switch` 的填充与对号/滑块随之自动反转），关联 `primary-soft` / `primary-border` / `primary-hover` / `primary-active` / `primary-link-*` 同步映射到对应中性阶梯；其他具体主色在浅深模式下保持自身色调。
- `soft` 默认浅底取 `light-9`、暗底取 `dark-9`；`soft-hover` 与 `border` 默认取 `light-7` / `dark-7`。显式自定义表面按实际亮暗选择，不能只按 `appearance` 猜测。
- 非主色 `ink`（`success` / `warning` / `danger` / `info`）先尝试原色，相对实际 surface、surface-muted 与 soft 背景都达到 4.5:1 就直接保留；不足时从 `generateColorShades` 派生档中优先按表面方向从小到大调整，必要时回退纯黑或纯白。表达式与半透明输入无法可靠比较时保留原色，不猜测或监听 DOM，应用自行验收。内置组件及 `status-ink-family(primary)` 在展示主色（文字、徽标、普通链接常态等）时统一直接使用 `primary` 基色；自定义主题色需确认文字对比度。
- `on-*`（实底上的文字 / 图标）始终默认纯白（仅 `primaryColor: 'neutral'` 深色模式下为 `#0d0d0d`），不按普通主色亮度自动反转为黑；五种 `on*Color` token 可由应用显式设为纯黑或其他颜色。它不与浅底文字 `ink` 合并。组件消费共享 `on-*`，不硬编码白色或自动黑白判断。固定白色可能使部分亮色自定义组合低于 4.5:1：这是已确认的产品契约，验收时如实报告失败组合与 `on*Color` 定制方式，不自动改黑、不调暗基色，也不关闭 axe 对比度检查；库不保证显式亮色加默认白字满足对比度。本条是实底前景规则的唯一出处，其他文档只链接这里。
- 内置组件的主色指示、进度、选中边框与边界统一直接使用 `primary` 基色，不因亮暗自动压暗或提亮；Button 实底保持透明默认边框。
- Checkbox、Radio 和 Switch 的选中实底、选中边框与交互边框统一直接使用原 `primary`，内容使用 `on-primary`；未选中态保持中性边界与悬停（`border-hover` / `text-muted`）；显式组件、边框与状态覆盖优先。禁止把派生色阶用作实底却沿用另一颜色的前景。
- 共享 `choice` / `choice-states` / `choice-surfaces` 配方保留 `$checked-border` 参数以支持组件级边框差异，默认统一映射为 `var(--leaf-frame-border-color, var(--leaf-color-primary))`（仅在显式配置 `frameBorderColor` 时生效，`borderColor` 不改变选中边框）；组件边框及对应状态覆盖优先。
- 组件不得自行挑选语义明暗派生档或中性数字档。常规状态使用映射后的 `*-soft`、`*-border`、非主色语义的 `*-ink`、主色或中性用途角色，或显式组件覆盖；确需新增全局导出角色时，先进入 `resolveColorRoles` 与准入审查并补齐基线测试。

## 视觉家族契约

### 字段外壳

Input、Select、AutoComplete、Textarea、InputNumber、TreeSelect、Cascader、ColorPicker 与日期 / 时间等字段使用 `styles/_mixins.scss` 的 `field` / `field-states`；不得在组件中复制一套默认边框色或自行混合近似灰色。

| 状态        | 默认契约                                                                                                                                                                   |
| ----------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 普通        | 共用正文、内容表面、边框；组件未显式覆盖时，Input 与 Select 最终边框一致                                                                                                   |
| 悬停 / 按下 | 默认与按下（未聚焦时）将外框切至 `primary-hover`（显式 `$focus: neutral` 字段为 `border-hover`）；保持背景、文字与阴影不变，显式状态覆盖与校验状态边框仍优先               |
| 聚焦 / 展开 | 默认采用清晰的 `--leaf-color-primary` 主题色边框配 2px 10% 淡主题色外环（`field-ring-variables`，仅显式传入 `$focus: neutral` 的字段使用中性边框与外环）；Mentions 通过内部 Textarea 继承 |
| 校验        | error 使用 danger，warning 使用 warning；校验语义不被普通聚焦覆盖                                                                                                          |
| 禁用        | 共用禁用背景、静止边框和不可交互规则；保留既有透明度行为                                                                                                                   |

字段的主题色聚焦由共享 `field($component, $focus: primary)` 配方默认提供，各字段只传入组件名称，除非确需中性弱化才显式选择 `neutral`，且不能各自重写颜色公式。Mentions、InputSearch、InputMask 与日期 / 时间组合字段通过内部 Textarea、Input 或 DateInput 继承。日期 / 时间分段的原生选区复用 info 蓝色与 on-info 前景，不新增全局变量。其他家族差异也必须先进入公共配方，再由组件选择。

字段文件里的内层原生控件 `border: 0`、分栏线、步进按钮分隔线、色板对比边框和浮层移动层透明边框，不等于字段外壳重复配色。审计按实际绘制职责登记；不能为了降低债务数字删除必要的内部边界或把它们都改成外框色。

新增组件的实现说明必须列出：所属家族、复用的 mixin / 共享实现、明确例外及理由、默认 / 状态 / 禁用的对应角色和相关状态 / 覆盖测试。没有现成家族时先审查配方，不先写一套颜色再补说明；实际效果与按需排障遵循 [质量规则](packages/react/QUALITY.md#当前验收规则)。

### 选项行

普通选项的候选、悬停和按下使用 `--leaf-color-option-hover`。使用独立候选背景的其他列表共用这一角色；有移动背景时只能由移动层绘制一次。下列 Select 风格选项使用共享的浅色逐行配方。危险操作、日历、分页等明确设计例外不能被机械替换成普通选项。

Select、Cascader、TreeSelect 与时间列的选项行消费 `choice-option(false, true)` 配方：未选中项悬停和键盘高亮使用 32% `option-hover` 的透明中性反馈（`choice-option-background()`）与完整继承正文文字色；已选中项使用 `--leaf-color-primary-soft` 浅主题色底与 `--leaf-font-weight` 字重、不再在右侧显示对号图标，且悬停/聚焦/按下/高亮不覆盖已选中样式。AutoComplete、Mentions、独立 Tree 与 Dropdown 继续使用中性 `choice-option` 配方（独立 Tree 保留对号，AutoComplete / Mentions 的 ARIA 选中表示当前候选并保留中性背景）。Menu 默认 `variant="neutral"` 悬停采用共享 32% `option-hover` 中性浅底，按下与选中独立使用 `--leaf-color-surface-muted` 与 80%/100% 继承文字色，具体填充见[Menu 状态契约](DESIGN-STANDARDS.md#menu)；三种皮肤不受 choice-option 配方改动影响。危险操作、禁用文字、搜索命中、日历 / 范围选中态保留各自语义，不扩大字段聚焦变体。

### 内容表面与动作

内容表面区分 surface、surface-muted、surface-raised；边框与 divider 不强行合并。Modal、Card、Drawer 等内容容器外框直接消费实体 `--leaf-color-border`，内部分区线消费 `--leaf-color-divider`。静止阴影复用共享阴影 token 并保留显式覆盖优先。Button 复用动作状态，不把 hover 色直接用于普通选项或字段外框。

Table 的表面、表头浅灰、排序、条纹、悬停、选中、柔化框线、固定列悬空内阴影和加载遮罩集中在 `softened-frame-color` 与 `table-family` 配方。表头使用基于当前表格表面混入 `--leaf-color-surface-muted` 的浅灰底，搭配常规前景色 `--leaf-table-text`（保留 `--leaf-component-table-color` 覆盖）与 `600` 字重文字；表格外框、表头 `1px × 1.6em` 短竖分隔线、单元格网格与行间分隔线共用经 `--leaf-color-divider` 70% 柔化混合的 `--leaf-table-frame-color`（保留显式边框色覆盖优先）。普通行悬停与斑马条纹均混入 `2% --leaf-table-text`、选中行直接复用悬停浅灰底且选中后悬停不变色、排序/悬停表头使用 `--leaf-color-surface-muted`、排序列复用表头浅灰底、激活排序三角与列宽拖拽线使用 `--leaf-color-primary`、加载遮罩基于当前表格表面计算、固定列悬空边缘使用 `table-family` 管理的 `--leaf-table-pin-shadow`（浅色 `6%` / 深色 `55%` 黑）；内部展开操作复用文字按钮的中性反馈，不新增全局颜色 token。

### 共享底板与内容表面

`panelVariant="card"` 的日期 / 时间面板画布以及 `Segmented Tabs` 轨道、`Calendar` 视图分段轨道使用 `--leaf-color-surface-muted`，不得再混入边框色或内容表面制造近似色。通过 ConfigProvider `theme.tokens.mutedSurfaceColor` 可统一设为精确颜色；不是修改 `neutralColor` 后期待派生结果恰好等于它。

`Segmented Tabs` / `Calendar` 视图分段选中滑块、`Transfer` 面板、`Drawer` 分区页脚与 `Card` / 面板内层内容直接使用净面 `--leaf-color-surface`（或页脚 `transparent`），避免多层灰底套叠；其中 `Segmented Tabs` 轨道外围使用透明边框、选中滑块配 `--leaf-shadow-sm`。`Table` 整体直接使用内容表面，无外层底板。显式组件背景 / 状态覆盖优先；不得为统一外层底板覆盖内部内容、嵌套主题或 Portal。

### 跨组件的有限配方

| 配方                                        | 责任与实际消费者                                                                                                                                                                                                                                                                                     |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `danger-soft-feedback-family`               | 危险浅底反馈，供 Dropdown / Menu 危险操作及 Form 错误摘要复用（悬停 / 按下共用 `--leaf-color-danger-soft-hover`） |
| `status-ink-family` / `status-label-family` | 五种语义的文字、浅底标签和实底前景（其中 `primary` 展示文字直接使用 `--leaf-color-primary`，其余四种语义小字继续消费 `*-ink`，Modal `danger`、Confirm 与 Result 语义状态图标底座消费未加深基色 `--leaf-status-label-base` 配 `*-soft` 减淡底色）；Typography / FileList / Tag 不再自行选择 `text-80` |
| `panel-canvas-family`                       | 显式 card 型日期面板的柔和画布；Modal 与 Drawer 直接使用 surface                                                                                                                                                                                                                                     |
| `segmented-surface-family`                  | 分段 `Tabs` 与 `Calendar` 视图切换共用 `surface-muted` 轨道、透明外框、`surface` 选中滑块与 `--leaf-color-text` / `--leaf-color-text-muted` 文字                                                                                                                                                     |
| `overlay-family(dialog / spotlight)`        | Modal / Drawer 默认共用无模糊半透明灰色遮罩（浅 28% / 深 55% 黑），可显式开启模糊；Tour 保留更强的无模糊聚光遮罩                                                                                                                                                                                     |
| `calendar-selection-family`                 | Calendar 与日期选择共用基于 `primary-soft` 的 opaque 范围底、整格选中底和 soft-hover 反馈；不等于普通选项反馈                                                                                                                                                                                        |
| `accent-halo-family`                        | Slider 滑块 `:focus-visible` 使用的 `--leaf-color-primary-alpha-20` 强调光晕；字段家族聚焦外环改由各自的 `field-ring-variables`（2px 10% 透明）承担                                                                                                                                                  |

内部 `ButtonControl` 的 `text` 形态以及紧凑的清除、关闭、显隐动作共用 `text-action-family` / `text-action`：默认正文文字、透明底，悬停使用 `option-hover` 的 50% 透明混合浅灰底，按下使用完整 `option-hover` 灰底，不改变几何。公开 `Button` 的 `variant="ghost"` 使用 `--leaf-color-primary-soft` 浅底与 `--leaf-color-primary` 前景，悬停切至 `--leaf-color-primary-soft-hover`，按下采用 16% `--leaf-color-primary` 与 `--leaf-color-primary-soft-hover` 混合过渡。Button `variant="danger"` 改为实底危险样式：静止直接使用 `--leaf-color-danger` 背景、`--leaf-color-on-danger` 前景与透明边框，悬停提亮至 `--leaf-color-danger-hover`，按下加深至 `--leaf-color-danger-active`（兼容属性 `danger` 内部回退至此唯一外观）。独立 `LinkButton` 的 `primary` 变体使用主题基色 `primary`，悬停和按下使用 `primary-link-hover` / `primary-link-active`；`secondary` 变体使用 `--leaf-color-text-muted` 并在悬停时转向 `--leaf-color-text`。`ButtonGroup` 默认共享外框采用 `--leaf-color-surface` 底面与 `--leaf-color-border` 外框及内部分隔线，选中项使用 `--leaf-color-primary-soft` 与 `--leaf-color-primary`；显式实底/浅底拼接模式（`.leaf-button-group--filled`）内部分隔线通过 `--leaf-button-on-color` 的 32% 混合产生。线形 Tabs 恢复主题色交互强调：未选中标签使用 `--leaf-color-text`，悬停使用 `--leaf-color-primary-hover`，按下使用 `--leaf-color-primary-link-active`，选中标签与底部滑移指示条使用 `--leaf-color-primary`（显式组件文字和指示颜色覆盖优先）。

`LinkButton` 与组件链接文字反馈按 HSV 规则与 `generateColorShades` 派生（`primaryColor: 'neutral'` 时映射到对应高对比中性阶梯）；`primary` 的 hover、active 显式配置仍覆盖对应链接状态。浅深模式（具体十六进制主色下）使用同一基色算法，区域主题通过 JS 配置重新派生；CSS 表达式和半透明输入保留原有混色回退，不读取 DOM。链接文字动作色不进行可读 ink 的对比度修正，应用需确认自定义颜色的实际对比度。组件 paint / 状态覆盖优先，不新增公共配置槽。链接颜色默认过渡 200ms、使用 Ant Design ease-in-out 曲线，线形 Tabs 文字与指示条过渡使用 `calc(var(--leaf-motion-color) * 1.5) ease`；两者随 motionDuration 缩放并遵守减少动态效果设置。

配方只增加内部共享变量，不扩展 `LeafThemeTokens` 派生色阶配置矩阵（`frameBorderColor` 仅作为全局统一外框描边入口与 `borderColor` 解耦，`dangerHoverColor` 为准入的 51 个全局角色之一）。Button 实底与危险外观默认透明边框，不因基色与背景接近而自动增加对比边框；显式 `frameBorderColor`、组件和状态边框配置仍优先（仅调整常规 `borderColor` 时不改变实底、文字与危险按钮的无边框外观），系统 forced-colors 的可辨识边界保留。`solid`、`outline` 与 `danger` 按钮及默认外框 `ButtonGroup` 共享极轻底阴影 `--leaf-shadow-control`：`solid` 悬停使用 `--leaf-color-primary-hover`、按下由基色混黑 10% 生成，`danger` 悬停使用 `--leaf-color-danger-hover`、按下使用 `--leaf-color-danger-active`；`outline` 按钮悬停时边框与文字切至 `--leaf-color-primary-hover`，按下时边框与文字进一步加深至 `--leaf-color-primary-link-active` 且保持位置静止。

Switch 关闭态使用中性灰轨道与亮色滑块：浅色与深色区域均消费 `option-hover` 轨道，滑块分别消费 `surface` / `text`，通过区域的 CSS `light-dark()` 选择，不新增颜色角色或运行时推断。默认边框与轨道同色，显式 `frameBorderColor` / 组件边框仍优先；关闭态 loading 图标使用对比清晰的中性色，不混入主题色。开启态继续使用 primary 轨道、`on-primary` 滑块与 primary loading 图标；显式 `onPrimaryColor` 只影响开启态，不改写关闭态滑块。

### 可读颜色与兼容性

五个语义 family 都具有基色、JS 派生档和用途角色。内置组件中 `success` / `warning` / `danger` / `info` 在普通表面及浅底上的语义文字继续消费以 4.5:1 为目标的 `*-ink`，`primary` 展示层文字与指示统一消费 `primary` 基色（应用需确认自定义主色的文字对比度）；实底前景见 [角色映射与选阶](#角色映射与选阶)。显式字色及组件覆盖优先。

浅色 / 深色表示运行模式，不是要求每个角色必须有两个不同色值。常规语义基色与 JS 派生数据跨模式共享，只有用途映射与 `'neutral'` 单色主色随实际表面切换。`*-ink` 是普通表面上的彩色文字，`on-*` 是实色背景上的文字 / 图标，二者不可合并。

CSS 表达式在服务端与客户端保持相同表达，不读取 DOM、canvas 或 color-scheme 推断颜色和模式。不透明具体颜色支持色阶和 ink 对比计算；表达式、半透明颜色和冲突表面需应用自行验收。无消费者的旧比例变量及零消费衍生角色已退役（迁移至用途角色或直接使用 JS 工具函数 `generateColorScale` / `generateColorShades`）；保留的 6 个光学配方只服务现有光晕、遮罩和插画，不作为新增用途 token 的模板。

Menu 的三种完整外观、Rate 的评分色、媒体对比、加载光泽和局部遮片有独立绘制责任，保留精确的局部例外。不能把相似颜色都抽成全局 token。实色标签前景消费共享 `on-*` 或相应自定义色前景配置；普通控件的重复混色不能当作局部例外。逐组件责任见 [迁移清单](packages/react/COLOR-MIGRATION.md)，实际静态结果见 [审计报告](packages/react/COLOR-AUDIT.md)。

## 新增组件的用色流程

1. **先确定绘制职责。** 阅读设计标准，列出外壳、内容、分隔线、选项、指示、遮罩等实际绘制区域；分别选择字段、选项、状态标签、内容表面、动作等已有家族。复合组件中的内部按钮和字段复用原组件，不单独调色。
2. **再列状态与角色。** 在实现说明或测试中说明普通、悬停、按下、聚焦、选中、校验、禁用和 loading 哪些适用、哪些保持不变，并标明消费的角色或配方。不是每个状态都需要不同颜色，更不需要对应一个新全局变量。不要把普通候选、持久选中和危险动作混成一种反馈。
3. **接入共享实现。** 优先复用 `_mixins.scss` 的现有家族；直接绘制文字或表面时消费用途角色。组件不复制色阶选择、基色混色或对比算法。没有合适家族时，先说明差异是否属于真正的新绘制责任，再决定扩展共享配方或保留局部实现。
4. **接入覆盖与继承。** 普通组件颜色使用 `theme.components` 已支持的 paint 入口，实例显式参数仍按组件公共契约生效；状态覆盖逐字段覆盖默认配方，未设置字段继续继承。不得为了默认值强写行内颜色，破坏区域主题、嵌套配置、Portal 或显式覆盖。新增公共配置必须有实际消费、类型和 API 说明，不能只生成变量。
5. **验证并同步。** 按下方同步表维护测试和产物，检查浅深模式、自定义基色 / 中性色 / 表面、嵌套主题、Portal（如适用）、SSR、显式颜色与状态覆盖。新增组件不扩充存量债务基线；局部例外要有具体职责和测试。

以下仅示意已有配方的消费方式，不代表新增公共组件或配置槽：

```scss
@use '../styles/mixins' as mixins;

.leaf-example-field {
  @include mixins.field(example-field);
}

.leaf-example-status {
  @include mixins.status-label-family(success);
  color: var(--leaf-status-ink);
  background: var(--leaf-status-label-background);

  &[data-solid] {
    color: var(--leaf-status-label-foreground);
    background: var(--leaf-status-label-base);
  }
}
```

字段示例默认采用共享主题色聚焦行为；中性聚焦仅作为显式、经审查的例外，不作为新字段的默认值。真实组件还需实现相应语义、尺寸、状态与覆盖，不能只复制这段颜色代码。

## 修改已有组件的用色流程

1. **先追溯，不先替换色值。** 从具体绘制节点的 SCSS / 行内样式向上追查：组件覆盖 → 家族配方 → 用途角色 → 基色或色阶；结合 `COLOR-MIGRATION.md` 与 `COLOR-AUDIT.md` 区分默认值、必要局部例外和待清理用法。不要因为两个 HEX 接近就合并语义。
2. **在正确层修复。** 同一家族不一致时优先修共享配方；用途选档或来源错误修 `colors.ts`；中性色阶错误修 `color-scale.ts`，语义比例与混色错误修 `color-shades.ts` / `colors.ts`；仅一个区域的独立绘制问题留在组件。共享层修改前搜索全部消费者，不能用单组件补丁掩盖公共缺陷，也不能为修单点而改变无关消费者。
3. **保留既有契约。** 覆盖默认、显式 token、组件 / 状态覆盖、禁用 / loading 不响应、嵌套区域和 Portal。颜色调整不附带几何、语义或焦点行为变化；确需改变公共行为时同步设计标准、双语说明和版本迁移。
4. **先迁移消费，再删除变量。** 搜索 `src`、文档示例、Tailwind 映射、测试、设计导出与生成脚本，确认直接及间接消费。无仓库消费者不代表无外部用户；公开变量的移除必须记录版本边界和替代方向，不能伪装成像素等价别名。最后重新生成并检查产物。
5. **验证实际影响面。** 单组件修改跑对应行为、编译样式和颜色测试；共享家族按消费者类别补基础测试；全局映射或默认值变更同步相关组件及设计导出。实际效果与按需排障遵循质量规则，不默认增加浏览器矩阵。不得只更新快照或登记次数来让失败消失。

## 变量的归属与管理

### 应该在哪一层处理

| 需求                                       | 首选实现                                                    | 不应该做                                                 |
| ------------------------------------------ | ----------------------------------------------------------- | -------------------------------------------------------- |
| 普通文字、内容底、边界、语义浅底或实底前景 | 已有 `--leaf-color-*` 用途角色                              | 在组件挑 `light-7` / `dark-3` / 中性数字档或写近似固定色 |
| 多个组件的相同绘制职责                     | 共享 mixin / 家族局部别名                                   | 为每个组件复制公式或增加同义全局 token                   |
| 单个组件的独立遮片、评分或媒体绘制         | 组件局部变量，必要时登记精确例外                            | 把一次性光学细节提升为全局状态矩阵                       |
| 业务主题或局部颜色定制                     | ConfigProvider `theme` / `tokens` / `components` 的已有入口 | 监听 DOM 回算色板，或把基础 CSS 变量写入当作派生 API     |
| 按下等状态变化                             | 现有共享动作 / 家族配方；必要时在配方内直接处理基色         | 默认新增一个公共 `pressedColor` 或一套百分比变量         |
| 确实需要独立配置的新共享角色               | 通过下节准入后新增类型、生成与消费                          | 先生成所有状态，等待未来组件使用                         |

`--leaf-color-*` 表示全局基色、色阶或用途角色；`--leaf-component-<name>-*` 是主题系统已有的组件覆盖命名，不可在 SCSS 中随意创造一个便声称支持公共配置。`--leaf-field-*`、`--leaf-status-*` 等家族变量与组件局部变量仅在所属根节点定义并作用于内部结构，不写入 `:root`、全局 token 表或 Tailwind 导出。局部变量也要避免覆盖嵌套组件的同名家族变量。

### 定义源与生成物

| 文件 / 区域                                                                | 维护责任                                                                              |
| -------------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `packages/react/src/colors.ts`                                             | 默认基色、共享用途映射、显式覆盖及 `sources` 来源；同一角色只在这里定义默认值         |
| `packages/react/src/color-scale.ts`                                        | 仅中性色的固定明度九档算法；不用于五种语义基色                                        |
| `packages/react/src/color-shades.ts`、`colors.ts` 的 `generateColorShades` | 语义派生档清单和固定 sRGB 混白 / 黑；不改变原色，不另造 500 档                        |
| `packages/react/src/color-recipes.ts`                                      | 仍有真实消费者的有限光学配方；不是新建比例矩阵的入口                                  |
| `packages/react/src/theme.ts`                                              | 公共主题类型、配置到变量的映射与纯合并；不复制颜色算法                                |
| `packages/react/src/styles/_mixins.scss`、组件 SCSS                        | 共享家族、绘制及覆盖消费；局部配方不自动成为公共 API                                  |
| `packages/react/src/styles/_palette.scss`                                  | 由 `generate:palette` 生成，禁止手改；`tokens.scss` 负责主题基础样式等非 palette 定义 |
| `packages/react/src/tailwind-tokens.ts`、设计导出脚本                      | 按实际公开范围映射同一生成源，不维护第二份默认色板                                    |
| `packages/react/scripts/color-contract-baseline.json`                      | 精确的债务 / 已审查例外登记；不是自由新增颜色的白名单                                 |
| `packages/react/COLOR-AUDIT.md`                                            | 审计脚本生成结果；修改源与登记后重新生成，不手写“通过”                                |

公开配置只通过 JS 主题对象新增。CSS 变量是消费结果；同值但职责不同的角色可以保留，不能因当前默认值一样就删除独立语义。反之，内部别名或可直接推导的状态不因“可能有人想改”而默认公开。

## 新增变量准入

新增全局颜色必须在审查中同时回答：

1. 现有角色与家族配方为什么不能表达？
2. 实际消费者有哪些？只有一个消费者时，为什么不使用组件局部变量？
3. 是否需要独立定制，修改后哪些组件应一起变化？
4. 浅色、深色、自定义颜色和嵌套主题如何生成？前景 / 背景对比如何验证？
5. 类型、运行时、静态产物、设计资源、中英文说明与测试是否同步？

不为未来假设生成完整状态矩阵。允许特殊组件只使用一次的局部颜色，但必须有真实视觉职责。已有独立语义即使默认值一样也不删除；兼容别名有迁移方向，不允许循环引用或无限 fallback。

## 自动约束与验收

静态扫描入口为 `pnpm check:colors`，分类颜色与编译样式测试位于 `packages/react/scripts/*color*.test.mjs`（聚合入口为 `pnpm test:colors`）。日常单组件修改只运行 `pnpm check:colors` 与对应类别的单个测试文件，不运行整组 `pnpm test:colors`；已有 `pnpm check` / `pnpm test` 聚合结果时不重复运行。浏览器排障与人工确认的边界统一见 [质量规则](packages/react/QUALITY.md#当前验收规则)，不另设颜色浏览器门禁。

- 用色检查必须覆盖全局派生定义和组件消费；新文件也必须扫描，不能只核对已有文件数量。
- 组件不得绕过配方新增默认 HEX / RGB / HSL、颜色混合公式或百分比 token 消费。业务传入色、ColorPicker 色板、QR 前景背景、媒体和强制颜色模式属于可说明的例外，不能全仓库一刀切。
- 未审查的存量用法登记为迁移债务，不代表符合目标规范；有独立视觉责任的局部例外需要逐项给出理由。两者都精确到文件、表达式和次数，不通过自动重建基线悄悄放行。
- 公共 `_mixins.scss` 不是免检区：其中的混色、固定色和比例变量消费使用独立的已审查配方登记，新增表达式或复制消费也要复核。配方登记不算组件债务，也不能证明状态优先级的实际绘制正确。
- `styles/tokens.scss` 的固定色阴影也按精确例外预算检查，不能通过把表达式搬到全局文件规避检查。修改公式、文件或次数时重新说明职责，不直接重建基线放行。
- 静态检查不等于视觉验收。需要定向排障时，按具体问题选择 Input / Select 等受影响组件的状态、外观、嵌套主题或显式覆盖，检查最终绘制与覆盖是否泄漏；不机械展开全部组合，也不要求 AI 日常逐项截图。
- 颜色生成器验证 CSS 表达式、SSR、对比度与兼容变量；修改默认生成结果时同步静态 palette 和设计 / Figma 导出。
- `guide/colors` 颜色页只展示六组全局色带、具体基色值与变量名，以及用 ConfigProvider 修改六组基色和实底前景（`on*Color`）的可运行示例，不添加用途映射、场景矩阵或高级参考。页面组合需要的颜色角色用法统一放在[界面设计指南](apps/docs/docs/guide/design-standards.mdx)，以公开变量和组件参数表达，不复制固定色板或派生算法；公共参数详情留在独立 API 参考，内部算法与迁移债务留在维护文档。

### 按改动范围同步

以下命令均从仓库根目录执行；完整行为、兼容、视觉和发布检查以 [质量验收](packages/react/QUALITY.md#当前验收规则) 为准，表中列出颜色专项的增量要求。

| 改动                             | 必须同步与检查                                                                                                                              |
| -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| 仅组件消费或局部例外             | 组件状态 / 覆盖测试、必要的例外登记；`pnpm check:colors` 及对应类别的单个编译样式测试文件（不跑全量 `pnpm test:colors`）                        |
| 共享家族配方                     | 搜索全部消费者，按类别更新家族颜色与编译样式测试；不因内部复用默认新增公共 token                                                            |
| 基色、色阶、用途映射或生成默认值 | 来源、色阶与主题单元测试；`pnpm --filter @ifhover/leaf-ui generate:palette`、`pnpm design:export`；设计资源静态检查                         |
| 新增 / 修改公共配置              | `theme.ts` 类型与映射、继承 / SSR / 显式覆盖测试、中英文 API 和示例；运行 `node apps/docs/scripts/sync-component-api.mjs`，核对说明与默认值 |
| 删除 / 重命名公开变量            | 全部直接 / 间接消费者、Tailwind 和设计导出、双语迁移说明；按版本流程说明替代方式，不留下悬空引用或无限 fallback                             |

设计资源检查使用 `pnpm --filter @ifhover/leaf-ui exec node scripts/verify-design-resources.mjs` 与 `node --check design/figma/code.js`。`pnpm check:colors` 只检查，不写报告或自动接受登记。需要更新报告时，从 `packages/react/scripts/color-contract.mjs` 调用 `scanColorContract`、`evaluateColorContract` 和 `renderAuditReport`，使用已审查的登记并确认检查通过后写入 `COLOR-AUDIT.md`。不能把自动接受基线作为修复。

静态扫描与算法测试不代表真实绘制已确认；实际效果与按需排障按质量规则处理，不默认增加浏览器检查。实底前景的对比度报告要求见 [角色映射与选阶](#角色映射与选阶)。

## 迁移方式

先收紧规范与检查，再按家族迁移。保持每批修改可验收，不根据色差阈值全仓库替换。移除过时消费后才清理生成配方；公开入口如需移除，按版本流程记录兼容性变化。未迁移项必须如实报告，不能把建立检查基线称为全库完成迁移。
