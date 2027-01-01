# Leaf UI 样式与交互标准

本文是组件默认外观与交互的具体契约（尺寸、状态、几何）。整体方向见 [设计风格](DESIGN-STYLE.md)，颜色角色、配方与验收见 [颜色系统规范](COLOR-SYSTEM.md)；本文未覆盖的情况按设计风格判断。文档与源码不一致时以当前源码为准，并向用户报告差异。

标注“待收敛”的条目是与设计风格冲突的现行实现：修改前先与用户确认；确认前按本文现行契约维护，不顺带改动。

颜色修改遵守颜色系统规范：使用基色输入、语义明暗派生、独立中性色阶和用途角色；家族配方只是实现复用，不是另一层颜色。不引入近似的组件默认色，在各主题下验证最终绘制结果；数值相同不代表语义相同。

## 基础

### 视觉方向

- 默认外观安静、可读。所有组件使用语义主题 token，支持浅色 / 深色区域，并继承宽松 / 紧凑密度；组件局部覆盖与显式尺寸优先。
- 桌面工具视觉：纯白（深色模式 `#0d0d0d`）净面与克制的黑白灰阶边界、柔和圆角，紧凑控件放在宽松的容器留白中，避免过度堆叠灰色底板。品牌色可配置（默认 `#007aff`，支持 `'neutral'` 自适应黑白灰单色主色），收敛至主要操作 `Button`、勾选/开关/滑块/进度、日历选中日期、默认线形标签页、表单字段聚焦、表格激活排序/拖拽指示与状态标识；卡片/分段标签页与菜单保持黑白灰中性外观；更换品牌色时视觉结构保持一致。
- 中性角色来自一套由 `neutralColor` 种子（默认纯灰 `#707070`）生成的共享色阶：默认灰阶不偏蓝，显式带色相的中性基色仍保留其色相。浅色模式把文字、边框、表面映射到适合浅底的档位，深色模式把同一色阶映射到深色表面。组件消费这些角色，不硬编码中性值。语义状态色和可读的焦点反馈与中性表面区分开。
- 可选主题预设可以使用更粗的外边框和偏移阴影；token 缺省时默认外观不变。全局 `borderWidth`、`controlShadow`、`surfaceShadow` 与显式组件状态绘制必须经由 ConfigProvider 生效，包括 Portal 和 API 反馈服务。结构分割线保留自身细线。
- 更粗的边框从内部控件几何和嵌套圆角中扣除，不增加控件高度。自定义阴影必须保留清晰的焦点轮廓、禁用语义、减少动态效果与强制颜色模式。预设只包含可移植的主题数据；文档装饰不得提供私有组件皮肤规则。

### 尺寸与密度

公开基础标尺统一见[界面指南：字号与字重](apps/docs/docs/guide/design-standards.mdx#字号与字重)、[间距与密度](apps/docs/docs/guide/design-standards.mdx#间距与密度)和[尺寸、圆角与阴影](apps/docs/docs/guide/design-standards.mdx#尺寸圆角与阴影)。默认值核对 `src/styles/tokens.scss`、`src/density.ts` 与 `src/theme.ts`（相对 `packages/react/`），不在此维护第二份基础数值表；各组件的特殊几何仍由下文约束。

- 组件尺寸是局部选择，密度是区域布局选择。紧凑密度面向指针 / 键盘的数据密集界面；触屏界面使用宽松密度或更大的显式控件，关键目标至少 24 px，建议 44 px。

### 圆角与嵌套

- 基础圆角 8px。小标签 4px，控件按 `sm / md / lg` 为 6 / 8 / 10px，选择浮层 12px，卡片为 10 / 12 / 14px，气泡浮层 14px，弹窗及抽屉 16px。小标签从基础值减 4px，控件增减 2px；选择浮层和普通卡片加 4px，气泡浮层加 6px，弹窗加 8px。增量不超过基础值，减量以 0 为下限。直角主题全部归零。
- Modal、Confirm 与 Drawer 使用 `--leaf-radius-xl`；Popover、Popconfirm 使用 `--leaf-radius-lg`；选择浮层与弹出菜单使用 `--leaf-radius-popup`；Card 等内容面使用 `--leaf-radius-md`；按钮、字段、行内菜单与表格顶部使用基础圆角。
- 嵌套表面使用同心曲线：`内圆角 = max(0px, 外圆角 - 内边距 - 边框宽度)`。例：外圆角 20px、内边距 6px、边框 1px 的通用浮层，内圆角为 13px。
- 选择类浮层与弹出 Menu 的选项圆角固定为浮层圆角减 4px（默认 `12px - 4px = 8px`，最小为 0），与 Select 一致，不随面板内边距变化；行内反馈层继承该选项圆角。日期 / 时间面板内的时间行、日期格与日历标题同样使用该选项圆角；周选择只在行首尾保留外侧圆角。其他嵌套表面使用共享几何辅助函数处理不等的横纵内缩。主题和组件内边距变化自动更新曲线；小圆角与直角主题收敛到 0。
- 独立控件、日历格、标签和图标保留各自的语义圆角。不要用裁剪掩盖圆角不匹配。

### 文字

- 只使用 400 / 500 / 700 三种字重：正文 400，控件和普通分区标签 500，强调文字和醒目标题 700。
- 正文使用 400，Modal、Confirm、Drawer 与 Card（`sm / md`）标题使用 `fontWeight`（默认 500），`Table` 各尺寸表头使用控件字重（默认 500）；`Card` `lg` 强标题使用 `headingWeight`（默认 700）；普通标签和按钮使用 `fontWeight`（500）。
- 伴随文字的指示物（Steps 图标、Result 与 Upload 符号）按文字尺寸确定大小，不按控件高度。

### 阴影与边框

- 默认 `Card` 通过轻阴影区分内容面与页面背景。`Collapse`（bordered）、`Modal` 与 `Drawer` 外框统一使用 `--leaf-color-border`（浅色 `#e5e5e5`，深色 `#262626`）；`Card` 内嵌标签栏分割线复用基于 `--leaf-color-divider` 柔化 70% 的 `softened-frame-color`；`Table` 默认平面无外框，网格与分隔线同样使用 70% `softened-frame-color`。
- `Button`（`outline`、`solid` 与 `danger`）及默认外框形态的 `ButtonGroup` 使用极轻的 `--leaf-shadow-control`（`0 2px 0 rgb(0 0 0 / 0.02)`）；`Upload` 符号徽标使用朝下的 `shadow-xs` 静止阴影，悬停不抬起；`Pagination` 当前页使用中性选中面且无阴影。
- 普通内部分割线、`Modal` / `Drawer` 内嵌线形标签栏底线使用更轻的 `--leaf-color-divider`（浅色 `#eaeaea`，深色 `#212121`），形成“外框清、内线轻”的层级。
- 默认字段、上传入口、`Card variant="plain"`、DataCard、卡片式 Table 和带框的 Collapse 共用 `--leaf-shadow-rest`，包含 1px 贴边阴影与向下偏移 1px 的底影。底影在浅色模式下模糊 5px，深色模式下模糊 2px。分段 `Tabs` 轨道保持扁平无阴影、选中滑块使用 `shadow-sm`；浮层、`Modal` 与 `Confirm` 使用 `shadow-md`；`Drawer` `shadow-lg`；滑块手柄使用各自抬起阴影。

### 像素网格

- 默认几何落在整像素：正文 / 次要 / 大号行盒为 20 / 18 / 22 px；30 / 34 / 38 px 控件、默认 Card 标题行盒（20 / 22 / 24 px）、浮层行与步骤指示器均为整像素。Steps 的小号、默认和大号图标为 16 / 18 / 20 px，纵向节点边长为图标的两倍。
- 显式小数 token、自定义字号、相对宽度和 SVG 内部坐标仍可能产生小数几何；不要为掩盖应用自身布局而对任意内容取整。

## 状态

### 状态契约

| 状态        | 要求                                                                                                                                                                                                                                                                     |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 默认        | 文字清晰、图标对齐一致、几何稳定                                                                                                                                                                                                                                         |
| 悬停        | 普通操作与悬浮按钮通过颜色、边框或阴影淡出反馈，位置与尺寸保持稳定                                                                                                                                                                                                           |
| 按下        | 立即的颜色反馈；`Button` 与其余控件、条目按下均使用克制的变色、透明度或阴影收敛（零按压位移、零按压缩放、零外缘波纹、不改变外围几何）                                                                                                                                    |
| 键盘焦点    | 焦点可见且无布局位移。默认和描边字段聚焦或展开时使用清晰边框与 2px 10% 外环。浅灰字段通过底色和中性轮廓提示焦点。校验态跟随语义色。按钮使用中性键盘轮廓。强制颜色模式使用系统轮廓。 |
| 选中        | 语义化的选中背景 / 指示加 ARIA 状态；不能只靠颜色，且已选状态的样式不受悬停或高亮覆盖                                                                                                                                                                                    |
| 禁用        | 不可操作，原生 / ARIA 状态正确；与 loading 区分                                                                                                                                                                                                                          |
| 加载        | 尽量保持标签与宽度；暴露 busy 状态；防止重复提交                                                                                                                                                                                                                         |
| 错误 / 警告 | 状态文字和图标；适用时提供可聚焦摘要；不只依赖颜色                                                                                                                                                                                                                       |
| 空          | 说明什么为空，必要时提供下一步操作                                                                                                                                                                                                                                       |

### 颜色

- 输入与选择字段默认使用 `variant="shadow"`，静止时以轻投影区分边界，悬停仅微调底色。`variant="outline"` 使用描边。`variant="muted"` 共用浅灰卡片底色，默认无静止阴影，悬停时微调底色，按下、聚焦和展开时进一步增强对比。鼠标或触摸点入时保持透明边框，键盘聚焦时补充中性边框和淡外环。InputNumber 的步进布局由 `variant` 控制，字段外观由 `fieldVariant` 控制。
- 主题色用于可操作的强调；success / info / warning / danger 表达含义。弱化文字保持可读；自定义色板须对实际前景 / 背景组合满足 WCAG 对比度。透明派生色使用预乘 sRGB alpha。
- 默认语义基色在 `colors.ts` 声明一次，浅深外观共享，经由 JS `generateColorShades` 与 `resolveColorRoles` 映射为 `--leaf-color-*` 用途角色输出；组件不得重新声明。基色：primary `#007aff`（支持 `'neutral'` 自适应黑白灰单色主色）、success `#4bb418`、danger `#ff4d4f`、warning `#e69f12`、info `#1677ff`。用户提供的具体 primary 保持原值，不改写、不强制为 500 档。
- 浅深模式都保留显式主色实底；外观切换只换用途映射与 `'neutral'` 单色主色（浅 `#0d0d0d` / 深 `#f5f5f5`，对应 `on-primary` `#ffffff` / `#0d0d0d`），不重新着色具体基色。语义 `ink` 与实底前景（`on-*`）的默认值见 [颜色系统：角色映射与选阶](COLOR-SYSTEM.md#角色映射与选阶)；主色实底与指示使用 `--leaf-color-primary`。不要为了让主色文字可读而提亮所有主色实底；显式组件 / 状态、前景和焦点覆盖优先。
- 键盘焦点反馈以清晰中性轮廓与主题色字段边框为主：按钮与常见控件复用 `--leaf-color-text-muted` 轮廓（可通过 `--leaf-color-focus` 显式覆盖），描边款输入与选择字段悬停切换边框至 `--leaf-color-primary-hover`。默认款和描边款聚焦或展开时采用 `--leaf-color-primary` 边框配 2px（10%）半透明主题色外环（校验态与显式中性字段分别跟随语义色或 `--leaf-color-border-hover` / `--leaf-color-text-muted`），`Slider` 滑块在 `:focus-visible` 时叠加 `accent-halo-focus-color`。
- 实底 Button 默认透明边框，即使基色与周围表面相同也不自动补对比边框（常规 `tokens.borderColor` 不改变其透明边框；显式 `tokens.frameBorderColor`、组件和状态边框覆盖及系统强制颜色模式仍有效）。保留独立的 on-primary / on-success / on-danger / on-warning / on-info 角色，即使取值相同。浅深模式可以共享取值；只有确有视觉或对比需要时才区分，不复制完整矩阵。
- Checkbox、Radio、Switch 的选中实底与边界统一使用原 primary 与 on-primary 内容。Checkbox 和 Radio 未选中时使用 `border-hover` 边框，悬停切换到主题色；不得把派生色阶用作实底却沿用另一颜色的前景。显式组件绘制覆盖优先。
- Checkbox 与 Radio 按下不缩放控件；选中边框与填充使用主题基色，显式组件边框与状态覆盖优先。Checkbox 对号与半选横线使用 SVG `stroke-dashoffset` 绘制过渡；Radio 圆点使用常规时长的中心裁剪和透明度过渡，圆框复用字段颜色过渡；时长随区域 motionDuration 缩放，遵守减少动态效果设置。
- Switch 关闭态在两种外观下都是中性灰轨道配亮色滑块，不用浅色轨道配深色滑块。轨道默认边框与填充同色；显式 `frameBorderColor`、组件、状态绘制覆盖优先。关闭态 loading 图标保持中性；开启态轨道与 loading 图标使用 primary，滑块使用 on-primary。修改 on-primary 不得改变关闭态滑块。
- Warning 图标、字段强调与状态填充使用共享琥珀基色（`#e69f12`）；警告文字独立派生可读 ink。Tag 的 soft 标签文字跟随对应语义基色，solid 标签文字使用白色；不要为文字对比度把所有警告强调色调暗。

### 动效

以区域 `theme.tokens.motionDuration` 为基准（默认 200ms）。`styles/tokens.scss` 定义各档时长与倍率，`shared/motion.ts` 的 Web Animations 读取相同倍率。新组件按用途选档。

| 用途 | CSS | 默认时长 | 使用范围 |
| --- | --- | --- | --- |
| 快速反馈 | `--leaf-motion-fast` | 120ms | 小图标切换、清除按钮、提示退场 |
| 常规反馈 | `--leaf-motion-duration` | 200ms | 控件状态、内容淡入和面板退场。颜色使用同档 `--leaf-motion-color` |
| 空间变化 | `--leaf-motion-slow` | 320ms | 面板入场、折叠展开、列表移位、标签指示条 |

- 普通过渡统一用 `--leaf-motion-easing`，默认 `cubic-bezier(0.4, 0, 0.2, 1)`。卡片和分段 Tabs 的滑块沿用 `--leaf-motion-spring`。拖动时跟随指针。
- 按钮和字段在常态声明 `--leaf-action-transition` 或 `--leaf-field-transition`，进入与离开共用文字、背景、边框、阴影和透明度过渡。悬停和按下保持几何稳定。菜单和选项仅渐变各自背景层。
- 加载图标线性旋转一周用 `--leaf-motion-spin`（900ms），光标闪烁用 `--leaf-motion-blink`（1s）。波形、骨架和进度等连续动画按周期与相位设计，随基础时长缩放。
- 组件遵守 `prefers-reduced-motion` 和 `theme.motion={false}`。退场完成由实际过渡时长决定，状态更新和键盘操作即时生效。

## 操作

### Button

- 外观：`solid`、`outline`、`ghost`、`danger`，默认 `outline`（公开 API 已移除 `text` 与 `link`，`text` 仅由内部 `ButtonControl` 保留供复合组件复用）。各外观按下时保持位置与尺寸稳定。
- 按钮与紧凑操作在悬停、按下和恢复时共用同一绘制过渡时长与缓动。`loading` 默认使用 `loadingMode="overlay"`（保留内容占位并居中淡入加载动画，保持原宽度不变）；显式传入 `loadingMode="inline"` 时在行内起始位置展示加载动画，并通过无弹性过渡平滑插值按钮宽度变化。无外缘波纹；指针激活不显示焦点光环；键盘焦点使用中性轮廓，强制颜色模式下仍可见。
- `solid`：默认透明边框配极轻底阴影 `--leaf-shadow-control`，悬停切至 `--leaf-color-primary-hover`，按下加深为基色混入 10% 黑色（`--leaf-button-active`），不量化。前景色见 [颜色系统：角色映射与选阶](COLOR-SYSTEM.md#角色映射与选阶)。
- `outline` 使用正文色、内容表面和轻底阴影。悬停时阴影淡出，边框沿用静止色，底色混入 2% 正文色。按下时阴影保持隐藏，边框使用 `--leaf-color-border-hover`，底色混入 4% 正文色。显式状态配置优先。
- `ghost` 使用浅灰底、正文色文字和透明边框。悬停和按下时底色逐级加深，深色主题下逐级提亮。
- `danger`：单一危险按钮外观（实底红白字），静止态使用 `--leaf-color-danger` 背景、`--leaf-color-on-danger` 前景、透明边框与 `--leaf-shadow-control` 轻阴影；悬停提亮至 `--leaf-color-danger-hover`，按下加深至 `--leaf-color-danger-active`。兼容属性 `danger` 标记为 `@deprecated`，传入时统一回退为 `variant="danger"`。
- 尺寸与水平内边距对齐整像素网格：`Button`、`ButtonGroup` 与 `LinkButton` 采用 `xs` / `sm` / `md` 三档标尺（移除公开 `lg` / `icon-lg`，以默认 `md` `34px` 为最大尺寸；`xs` 在 `34px` 基准下为 `max(24px, calc(var(--leaf-control-height) - 12px))` 即 `24px` 高度、`4px` `--leaf-radius-sm` 圆角、字号与行高减缩为 `12px / 16px`）；`Button` 的 `xs` / `sm` / `md` 常规水平内边距分别为 `9px` / `9px` / `11px`（含 1px 边框视觉边距 `10 / 10 / 12px`），存在图标或加载指示器时仅图标所在一侧收窄为 `7px` / `7px` / `7px`（含边框 `8px`，支持自动识别首尾直接子级 `svg` 图标与显式 `data-icon="inline-start"` / `"inline-end"` 标记）；`xs` / `sm` / `md` 图标尺寸对应 `12px` / `14px` / `16px`、图文间距为 `4px` / `4px` / `6px`，纯图标按钮使用 `size="icon-xs" | "icon-sm" | "icon"` 正方形零内边距（内部复合组件 `ButtonControl` 继续兼容 `lg` / `icon-lg`）。显式交互 token 与组件状态覆盖优先。

### LinkButton

- 独立行内链接动作组件（替代原 `Button variant="link"`），传入 `href` 时渲染原生 `<a>`，否则渲染 `<button>`；不叠加按钮外框、默认底色与控件高度限制。
- 支持 `variant="primary" | "secondary"`（`primary` 使用 `--leaf-color-primary` 搭配 `--leaf-color-primary-hover` / `--leaf-color-primary-active`，`secondary` 使用弱化中性文字并在悬停时转向正文色）、`size="xs" | "sm" | "md"`（图标 `12 / 14 / 16px`，`xs` 字号/行高减缩为 `12 / 16px`）、`underline: boolean | 'hover' | 'always' | 'none'`（默认 `'hover'`）、`external`、`icon`、`disabled` 与 `loading`。

### ButtonGroup

- 独立按钮组组件（包含 `ButtonGroup` 与 `ButtonGroupItem`），`role="group"` 容器默认 `attached={true}` 使用单一共用外框（`1px` `--leaf-color-border`、`--leaf-current-radius`、`--leaf-color-surface` 与 `--leaf-shadow-control`）、`overflow: hidden` 与 `1px` 内部分隔线；容器 `size` 与按钮标尺一致支持 `xs` / `sm` / `md`（`24 / 30 / 34px`），组项水平视觉边距为 `10 / 10 / 12px`、图标 `12 / 14 / 16px`，纯图标项传入 `size="icon"` 时自动随分组尺寸映射为 `icon-xs` / `icon-sm` / `icon`。
- 支持 `ButtonGroupItem` 单项 `selected` 以及组级受控/非受控单选与多选（`value` / `defaultValue` / `onValueChange` / `multiple`）；悬停项与默认描边按钮共用 `outline-hover`，选中项采用 `--leaf-color-surface-muted` 浅底、`--leaf-color-text` 前景与 `--leaf-font-weight` 字重，同时兼容直接嵌套 `Button` 与 `Dropdown` 触发器。
- 设置 `attached={false}` 时改为独立间距按钮排列；显式传入实底外观（`variant="solid" | "danger" | "ghost"`）且紧贴排列时切换为无共用外框的拼接模式（`.leaf-button-group--filled`），分隔线使用各按钮的半透明前景色。

### 紧凑操作

- 清除、显隐、关闭等紧凑操作及内部复合组件继续复用 `ButtonControl` 的 `text` 形态与 `text-action` 配方（无边框透明底、半强度与完整强度的中性选项悬停反馈），保留所属组件的点击区域尺寸，最小 24px。
- 每个纯图标操作都需要可访问名称；当相邻文字已表达含义时，图标为装饰性。

### Pagination

- 默认使用描边样式 `variant="outline"`；`variant="ghost"` 为常规分页与翻页按钮提供透明无边框样式。两者共用控件高度 token、稳定的按下几何与默认 `--leaf-color-text` 正文色（含总数、省略号与条数标签）。
- 上一页、下一页按钮采用正方形纯图标按钮，仅展示左右箭头图标并通过 `aria-label` 保留“上一页 / 下一页”（英文 “Previous / Next”）无障碍名称，不展示文字标签。
- `outline` 与 `ghost` 模式下，非当前页与翻页按钮分别保持表面填充描边（`outline`）或透明无边框（`text`）；当前选中页使用 `surface-muted`、正文色和强字重，无阴影，保持不可点击、悬停时鼠标指针保持 `default` 且无视觉变化，不使用滑动指示器过渡动画（整组分页 `disabled` 时同步应用禁用透明度与 `not-allowed` 指针）。
- `showSizeChanger` 在禁止输入搜索的紧凑下拉框内部展示 `{count} 条/页`（英文 `{count} / page`）；`showQuickJumper` 展示“跳至 [输入框] 页”（英文 “Go to [input] page”），在 Enter 或离开分页区域时提交，不覆盖已点击的分页操作。`showTotal` 接受布尔值或渲染函数，页码和每页条数变化使用同一回调。

## 选择与导航

### 选项行

- Select、Cascader、TreeSelect 与时间列的选项状态：未选中项悬停和键盘高亮使用半强度中性反馈（32% `option-hover`）与完整继承正文文字色；Select、Cascader、TreeSelect 已选中项使用浅灰 `--leaf-color-surface-muted`，时间列采用 `--leaf-color-primary-soft`，均使用 `--leaf-font-weight` 字重、不再在右侧显示对号图标，且悬停/聚焦/按下/高亮不覆盖已选中样式（`TreeSelect` 在 `treeCheckable` 模式下保留复选框，仅完全勾选的节点显示选中底色）。AutoComplete、独立 Tree 与 Dropdown 继续使用中性 `choice-option` 配方（独立 Tree 保留选中对号；AutoComplete 的 ARIA 候选态保持中性）。
- Checkbox 与 Radio 禁用时，未选中的指示器使用 `surface-muted` 背景和 `border` 边框，已选中或半选的指示器使用 `border` 背景，保留组件级 disabled 颜色覆盖；文字和整体不可交互状态沿用共享禁用规则。
- 每行只渐变自身背景色（默认 200ms），不使用移动高亮、透明度或内缩动画。
- Cascader、AutoComplete 与 TreeSelect 浮层行跟随当前控件高度（宽松 / 紧凑 34 / 32 px，遵循显式组件 token），Select 选项默认使用独立浮层选项高度 `--leaf-density-option-height`（宽松 / 紧凑 30 / 28 px，不随 Select 控件高度拉伸），Select 与 AutoComplete 的显式 `optionHeight` 优先；Select、Dropdown、AutoComplete 与非树线模式 TreeSelect 浮层的候选项之间统一留出 2px 间隙（与 Cascader 一致），长标签换行并增高行。Select 浮层外框内边距默认为 `4px`、分组标题上下内边距收敛为 `6px / 2px`；Select 默认本地搜索（`filterOption === true`）保持全局子串匹配，将前缀匹配（`startsWith`）排在非前缀匹配之前并保持组界顺序，使用 `--leaf-color-primary` 粗体 `<mark>` 高亮字符串、数字及简单 JSX `label` 中的命中子串（`optionRender` 第二个参数透传 `{ query, highlight }` 上下文，自定义组件不自动穿透）；`filterOption` 为自定义函数或 `false` 时维持原顺序。其他浮动列表（Menu 子菜单、时间列）使用通用浮层选项最小高度。Tree 的层级缩进属于行布局。
- Dropdown 浮层外框默认内边距为 `4px`，候选项间隔 `2px`（由 `--leaf-component-dropdown-gap` 控制），未指定宽度时从 160px 最小宽度按完整内容增宽，达到最大宽度或视口边界后才换行；右侧 extra 按自身内容占位，不固定占据一半菜单。`size` 的 sm / md / lg 同时控制字号、行高、图标（`12 / 13 / 15px`）、选项最小高度（默认 `30 / 32 / 34px`）与行内间距（`6 / 8 / 10px`，默认 md 图文间距仍为 12px），子菜单继承尺寸。含子菜单的父菜单项收窄右侧内边距且悬停/展开时箭头保持静止；分组标题上下间距收敛为 `4px / 2px`；子菜单紧贴父触发项边缘并与当前触发项顶边平齐，向父菜单方向内收消除外侧空隙。
- 浮层外框默认使用 `--leaf-radius-popup`（12px，组件圆角覆盖优先），选项为该圆角减 4px（默认 8px，最小 0）。所有基于 DateInput 的日期 / 时间浮层跟随 DatePicker 字段槽。Portal 几何不得继承外层 Card 或 Menu 的表面圆角。
- 选中值变化时立即更新触发器标签，不重放内部文字动画。Cascader 父级变化时立即替换更深列，不用会被看成闪烁的淡入。 展开新列时保持已有列的宽度和选项内边距。自动宽度按内容增宽，固定宽度或与控件等宽时为下级预留位置，超出可用宽度的列横向滚动。

### 多选标签

- Select、TreeSelect、Cascader 共用多选标签：按控件高度与边框派生高度（高度随密度和尺寸派生，圆角减去内边距和边框，直角主题归零），使用无内描边标签与 `4px` 统一间距。标签在默认和描边字段上用 `surface-muted`，在浅灰字段上用 `surface`，可移除标签尾端收窄为 `4px` 内边距以对称包裹 `16px` 关闭按钮（悬停背景为 `option-hover`），溢出 `+N` 计数使用弱化文字与 `tabular-nums`。Select 与 TreeSelect 多选空态行内起点保留 `var(--leaf-density-field-padding)`（`10px` / 紧凑 `8px`）以对齐单选字段，存在标签时切换为与上下内边距一致的对称行内起点；Cascader 在存在选区时共用该对称内边距。行内终点预留清除与箭头的实际空间；显式组件内边距优先。
- `Select` 默认不换行（`tagWrap={false}`，放不下的标签折叠为 `+N`，传入 `tagWrap` 允许换行）；`TreeSelect`、`Cascader` 默认换行（`tagWrap={true}`，传入 `tagWrap={false}` 或 `maxTagCount="responsive"` 保持单行、截断长标签并把多余值折叠为 `+N`）。放不下标签时只显示计数。
- 折叠只影响展示，不改变选择或 FormData；按宽度折叠不重放选择入场动画。
- TreeSelect 在浮层卸载后保留展开分支；搜索展开是临时的，方向键只展开；checkbox 行的标签与空白区域都可激活。

### 浮层滚动

- Select、AutoComplete、TreeSelect、Cascader 的浮层溢出使用共享 Scrollbar，包括 Cascader 列的横向溢出。每个滚动区域只保留一个滚动视口，使虚拟列表测量、滚动回调和键盘导航使用同一元素。滚动条交互保留触发器的输入焦点。

### Menu

- 菜单统一使用纵向中性外观。悬停使用 32% option-hover，选中与按下采用 surface-muted，未选中项使用 80% 继承色，选中项使用完整文字色。
- 在 className 与 popupClassName 对应的类中通过 --leaf-menu-selected-color、--leaf-menu-selected-background、--leaf-menu-selected-border 和 --leaf-menu-selected-shadow 控制选中项。
- 所有外观的菜单项统一使用控件字重（默认 500），内联、浮动、选中与未选中项一致；行背景覆盖层保持 `inset: 0`（不做矩形内缩扩张），保留危险语义、禁用行为、键盘轮廓、减少 / 关闭动效与系统强制颜色。只高亮当前页，不高亮其祖先。
- 子菜单由点击、键盘或代码更新展开状态时共用相同过渡；首次挂载为展开状态也有进入动画，首次懒加载先建立收起布局，关闭时保留内容并立即禁用交互。快速反向切换从当前进度继续；嵌套子菜单只响应自身展开状态，折叠态浮动弹层独立管理开启状态且透传自定义渲染、链接包装与类名，折叠叶子项通过 `Tooltip` 展示名称。内联子菜单中按下 `Escape` 只收起当前焦点所在最近一层父级并将焦点移回父项，减少或关闭动效时直接呈现目标状态。
- 内联菜单行使用基础圆角（默认 8px），浮动弹层外框使用 `--leaf-radius-popup`（默认 12px，内边距 `4px`）配 `8px` 同心选项。顶层行高为控件高度加 2px（36 / 34px），二级及更深子菜单与折叠浮动子菜单行最小高度与控件高度对齐（`var(--leaf-control-height)`，默认 `34px`，允许内容撑高不写死像素高度，项间距 `3px`）；16px 图标占 20px 槽，图标与文字间距 12px。内联子项占满菜单可用宽度，不显示层级竖线；二级项的内容起点与有图标的一级项文字起点对齐，更深层级每级缩进 32px（由 `--leaf-menu-depth` 计算）。内联和浮动子菜单的未选中文字均基于 `currentColor` 与 `transparent` 混合以适应 `--leaf-component-menu-background` 等自定义或透明背景；折叠菜单传透明背景时浮层回退至 `--leaf-color-surface-raised`，组件文字与背景覆盖优先；`embedded` 模式清除外框背景与内边距、居中折叠图标并对中性选中态使用半透明混色（供外层侧边栏容器嵌入使用）。选中、危险和禁用语义保持原样；子菜单与浮层保留共享的展开动效，按下只应用颜色反馈而不做按压缩放。

### Tabs

- 只支持横向，提供 `type?: 'line' | 'card' | 'segmented'`（默认 `'line'`）；标签按下只更新颜色反馈，不做按压缩放。
- line：沿用简洁开放式线形规范。项间距 `16 px`、左右内边距 `8 px`、直角，行高 `--leaf-tabs-line-height` 为字号加 `8 px`（`sm` 保持基础字号 `--leaf-font-size`），上下内边距小/默认/大分别为 `8 / 12 / 16 px`（与行高相加导出默认最小高度，显式组件高度、字号和 gap 覆盖优先）。未选中标签使用 `--leaf-color-text`，悬停使用 `--leaf-color-primary-link-hover`，按下使用 `--leaf-color-primary-link-active`，选中使用 `--leaf-color-primary` 配轻描边 `text-shadow: 0 0 0.25px currentColor`（颜色过渡使用常规档；显式组件文字、mutedColor 与 indicatorColor 覆盖优先）。头部支持前置 `prefix` 插槽，底部默认绘制 `1 px` 全宽 `--leaf-color-divider` 分割线（`placement="bottom"` 时放在栏顶，`divided={false}` 可隐藏），共享滑移指示条默认使用 `--leaf-color-primary`（2 px 厚，与标签等宽；可通过组件 indicatorColor / indicatorBackground 覆盖），切换选中项时通过 `transform` / `width` / `height` 平滑滑移（`--leaf-motion-slow` 与 `--leaf-motion-easing`）。
- card：去掉外围栏，项间距 4 px，未选中标签使用弱文字色（`--leaf-color-text-muted`），选中滑块使用 `--leaf-color-surface-muted` 配 `--leaf-color-text` 文字。滑块使用 `--leaf-motion-spring` 移动到选中项，保持 30 / 34 / 38 px 控件尺寸与 12 px 行内内边距。
- segmented：浅灰外轨（`--leaf-segmented-background`，即 `--leaf-color-surface-muted`）配 `1px solid transparent`（`--leaf-segmented-border`）且无外轨阴影，默认内边距 3 px，小尺寸上下内边距为 2 px、左右仍为 3 px；项间距 3 px；轨道高 30 / 34 / 38 px，标签行内内边距 14 px。使用 `--leaf-color-surface` 纯白滑块配 `--leaf-shadow-sm` 阴影与 `--leaf-color-text` 文字（悬停 / 按下高亮为 `--leaf-color-text`，未选中为 `--leaf-color-text-muted`）。滑块使用 `--leaf-motion-spring` 移动到选中项。
- 大尺寸 card 与 segmented 外观的标签行内内边距为 18 px，项间距为 8 px，分段轨道内边距为 4 px；显式组件 gap 和 padding 继续优先。
- `block` 等宽铺满；省略项内容可作为只有标签栏的视图切换器。标签溢出时在两侧显示描边纯图标滚动按钮，仅在标签栏悬停或获得键盘焦点时出现。
- 标签页选项支持 `count?: ReactNode` 计数徽标：默认 `4px` 小圆角（`--leaf-radius-sm`）、`1px 4px` 内边距、`12 / 16px` 字号行高、`500` 字重与 `tabular-nums`，常态为 `--leaf-color-surface-muted` 配 `--leaf-color-text-muted`（分段模式常态为 `--leaf-color-option-hover`）；选中态下 `line` 使用 `--leaf-color-primary-soft` 配 `--leaf-color-primary-ink`，`card` 使用 `--leaf-color-surface` 配 `--leaf-color-text`，`segmented` 使用 `--leaf-color-surface-muted` 配 `--leaf-color-text`。
- 内容与面板高度立即更新，无入场、淡入、滑动或高度动画；三种外观的选中指示条 / 滑块均保留移动动画（`card` / `segmented` 使用 `--leaf-motion-spring`，`line` 使用 `--leaf-motion-slow` 与 `--leaf-motion-easing`）。
- Tabs 不作为表单字段提交；需要原生提交时由表单单独持有字段。

### Tag

- 外观 `soft` 与 `solid`，字重 500，标签最小 12px，统一使用组件小圆角。soft 使用浅色背景与颜色文字，solid 使用语义颜色背景与白色文字；默认标签为灰色背景和黑色文字。标签不提供内置圆点，只有显式 `icon` 才增加前置内容；显式组件圆角 / 绘制覆盖优先。
- CheckableTag 与 TagGroup 未选中使用中性 soft，选中使用 primary solid，两个状态保持相同圆角。关闭按钮的视觉背景收敛到图标尺寸，保留键盘焦点轮廓。

### Badge

- 省略 `children` 时以 `.leaf-badge--standalone` 在当前文档流中直接内联渲染胶囊或圆点而不使用绝对定位或白环分隔（显式传入 `false` 仍不展示）。
- 附着 Badge 默认 `placement="outside"`：计数的行内起点固定在目标行内终点边界内 14 px，红点使用 8 px 锚点。两者最小尺寸时位置不变，只向行内终点方向外扩；更宽的值不围绕目标边界重新居中。
- `placement="inside"`：指示器距顶部和行内终点 6 px，向内扩展，两种外观都加 2 px 表面色分隔环（环外缘距目标 4 px）。
- 位置不改变目标几何或交互；确保目标有空间容纳指示器而不遮挡内容。两种位置都在 RTL 中镜像，只影响附着指示器。

### Steps 与 Avatar

- Steps 横向排列时标题居中，标题下方的圆角短条等宽对齐，小号、默认和大号厚度为 3 / 4 / 5 px。已完成和当前步骤的标题、图标和短条共用主题色，当前标题加粗。等待段用中性灰，跳过段用虚线并隐藏描述。纵向排列时圆角方形节点由细线连接，节点内展示图标或序号，完成后在右下角叠加绿色对勾。错误步骤的标题与短条使用同一危险色。`percent` 填充当前步骤下方的短条。
- Avatar 默认使用单道 2px 表面色边框。`AvatarGroup variant="tilted"` 默认使用圆角方形，成员与折叠人数交替倾斜 10°。外框宽度随头像字号变化，最小 2px，按图片中心区域的主色相取色，图片无彩色或无法读取时与人数块共用中性边框。`radius` 可覆盖形状圆角，单个头像优先于组设置。`badge` 放在头像右下角的裁剪区外，状态含义由头像可访问名称提供。
- AvatarGroup 的纯文字头像按组内顺序循环使用 primary / info / warning / danger 的 soft 与 ink 配对及中性 surface-muted / text-muted；仅用于区分成员，不表达状态。图片、默认图标、独立 Avatar 与人数计数保留中性回退，显式 Avatar 绘制覆盖优先。

### 日期与时间输入

- 单行字段共用稳定的 240px 默认宽度（Input、InputNumber、InputSearch、Select、AutoComplete、Cascader、TreeSelect 与单值日期 / 时间），最大宽度不超过容器；选值 / 清空不改变宽度。日期区间 300px，日期时间区间 380px，日期时间显示秒或时段时单值 280px / 区间 440px，纯时间区间长格式 300px。显式 style.width 优先；FormField 内默认铺满，Textarea 保持 100%。`InputNumber variant="split"` 仍以整组共用同一 `240px` 默认宽与外置 8px 间距，在输入框左右两侧独立放置正方形纯边框减 / 加按钮并将输入数值居中展示。

- 日期、时间和范围字段共享原生 input 的分段选择：数字输满或无法接下一位时自动换段；Tab / 空格切到下一段（包括空段），Shift + Tab 返回上一段，左右键换段，上下键步进，Home / End 到首尾。首段 Shift + Tab、末段 Tab 按正常顺序离开字段，不循环；清除可用全选后 Delete；输入框前置纯展示日历 / 时钟图标（无独立点击交互、不随开关态变色），悬停清除按钮贴合字段尾部，点击字段展开面板，Alt + 下键移入面板。
- token 型日期 format 决定段顺序与字面量；函数型或无 token 的格式保留文本输入；DatePicker 仅支持单值，不支持多日期数组。粘贴整值沿用既有解析器。输入中保留不完整草稿，非法日期或越界时间不提交；Escape 还原，表单值始终是已提交的标准格式。
- 只保留 DatePicker 与 DateRangePicker，通过 picker 切换日期、时间、日期时间或日历粒度。分段选中文字使用 info 蓝色与 on-info 前景；字段聚焦 / 展开沿用对应外观的共享 `field` 配方。有效输入实时更新日历与时间列，不提前提交表单值。
- 时间浮层复用独立时、分列，开启秒后增加秒列；12 小时制另有时段列，上午 / 下午与列标题保持单行；列数增加时浮层随之加宽。分钟 / 秒步长默认 1，保留已有非步长值。时间行文字居中，复用 `choice-option(false, true)` 的中性悬停与 `--leaf-color-primary-soft` 选中浅底（不显示右侧对号、悬停不覆盖选中态），Scrollbar 使用 sm 与 persistent；打开时当前项居中，键盘跳过禁用项。
- 时间列点击只调整草稿，不自动关闭；确定或 Enter 提交。纯时间模式默认在外部点击 / Tab 离开时提交有效调整，needConfirm 时放弃。时间区间分为开始 / 结束两组并以细线分隔，不显示时长；未允许跨夜时禁用早于开始的结束时间。

## 表面与复合组件

### 对话框通用

- 默认表面中，对话框标题、表单边缘与页脚操作共用同一行内内边距；正文与标题、操作之间有足够间隔。标题与辅助描述共用独立的文字列；关闭操作在行内终点；正文滚动时标题与页脚不动。
- Modal、Drawer 及基于 Modal 的浮层默认使用半透明灰色遮罩、无背景模糊；ConfigProvider `maskBlur` 显式开启模糊。
- Modal 与 Drawer 的标题图标共用中性表面，与右侧标题文字保持 `--leaf-dialog-gap` 水平间距（宽松 12 px / 紧凑 10 px，窄屏 12 px），具体几何遵循各自组件约定。边框与表面来自当前浅 / 深区域，包括自定义色板与密度。
- 对话框锁定背景页面滚动时优先锁定根元素 `documentElement` 并结合 `scrollbar-gutter: stable`（存在占宽度滚动条且不支持时回退 `padding-right` 补偿）保留原生滚动条占位，避免开关弹窗时页面宽度跳动；仅当 `body` 自身承担独立滚动容器时才同步锁定 `body`。

### Modal 与 Confirm

- 水平居中，普通高度时通过额外的底部弹性留白维持视觉偏上，位置与底部视口内缩 16dvh（限制在 24–160 px）时一致。内容增高时优先压缩额外留白，顶部至少留 80 px，底部至少留 24 px，超出可用高度则滚动正文。Message 从距顶部 24 px 处开始显示，弹窗位置与消息数量和高度无关。
- 默认阴影为共享 `shadow-md`；显式组件与表面阴影优先。
- Modal 与 Confirm 统一使用 `--leaf-radius-xl` 圆角（默认 24 px），外框使用实体 `--leaf-color-border`；标题区、正文区与页脚操作区之间不绘制横线分隔，统一通过容器内边距与区块留白组织层次；显式组件圆角和边框颜色优先。
- Modal 默认使用内容表面（默认浅色 `#ffffff` / 深色 `#0d0d0d`）。标题使用大号文字（默认 16 px）与常规控件字重（`fontWeight`，默认 500），说明与上方标题间隔 `--leaf-spacing-xs`（4 px，紧凑 3 px，与容器区块 `gap` 12 px / 10 px 拉开层次）；对话框浮层本身承担统一的四周内边距（宽松 16 px / 紧凑 12 px）与区块间隔 `gap`（宽松 12 px / 紧凑 10 px），标题栏与页脚本身不再叠加内边距（`padding: 0`，仅在显式分区覆盖或自定义页眉 / 页脚背景时抵消外边距贴边生效）；标题与描述直接位于浮层内部（无标题时不渲染空标题栏）；正文滚动画布保持 `width: auto` 与横向全宽以抵消 `.leaf-scrollbar` 的 `100%` 宽度约束并使滚动条贴边，内容容器补齐行内边距并归零首尾子元素外垂直边距；Modal（含 Confirm）与 Drawer 页脚默认保持 `transparent`（延续内容表面，可通过 `footerBackground` 覆盖；显式覆盖背景时贴合左右与底部同心内圆角并默认保留 `--leaf-spacing-md` 上下留白），存在上方区域且未覆写背景或页脚内边距时补充 `--leaf-spacing-sm`（8 px，紧凑 6 px，与区块 `gap` 合计 20 px / 16 px）上外边距（`size="mini"` 与 Confirm 同样补充 `--leaf-spacing-sm` 8 px / 紧凑 6 px）以与表单字段间距区分并保持底部包裹平衡，取消操作默认使用描边按钮。关闭按钮为 32 px、内边距 8 px、内部图标 16 px，固定绝对定位于浮层右上角：纵向按首行标题行高垂直居中（`inset-block-start` 从顶部外边距出发并叠加 `(line-height-lg - 32px) / 2`，默认 11 px、紧凑 7 px），横向从外边距减去按钮自身 8 px 内边距（`inset-inline-end` 默认 8 px、紧凑 4 px，低边距场景下限保护 4 px），使 16 px 关闭图标精准对齐首行标题中心与内容行内终点边界；关闭按钮圆角按同心圆角公式（外框圆角减去最小边内缩与边框宽度）派生（默认宽松 15 px、紧凑 16 px 正圆，直角主题归 0）；启用浮层关闭按钮时自动为头部文字行内终点预留避让距离（无标题、无顶部标签且未覆写正文内边距时，为非 `mini` 首块正文预留相同右侧避让，为 `mini` 正文保留左右对称避让），避免文字或控件与关闭按钮重叠。支持通过 `padding?: ContainerPadding`（`number | string | 'none' | { header?, body?, footer? }`）按整体或分区独立覆盖内边距；显式组件内边距与分区背景优先（Confirm 不继承公开 `padding`）。
- Modal 开合动画采用原地缩放（`scale(0.9) ↔ 1`）叠加轻柔失焦对焦（`blur(4px) ↔ 0px`）与透明度过渡，与 Drawer 共用空间变化入场和常规退场时长，遮罩与面板同步；减少动态效果下关闭缩放与模糊。
- Modal 的标题图标底座在默认 `size="md"` 下使用大号控件尺寸（默认 40 px），图形为 20 px，无边框，圆角使用基础圆角 `--leaf-radius`（默认 10 px），顶部与标题行对齐（`align-self: flex-start`，不做垂直居中）；默认采用 `--leaf-color-surface-muted` 灰色背景配 `--leaf-color-text` 黑色/正文色图标。`size="md"` 说明使用区域小号文字（默认 13 px / 行高 18 px）。启用 `danger` 时主确认按钮切为 `variant="danger"`，标题图标底座消费 `status-label-family(danger)` 的减淡红色背景（`--leaf-color-danger-soft`）与直接危险色前景（`--leaf-status-label-base`，即 `--leaf-color-danger`，不加深）。
- Modal 新增 `size="mini"` 紧凑确认布局：未手动设置 `width` 时默认收窄至 `340 px`；头部改为居中纵向排布（图标底座扩展为 `controlHeightLg + 2px`，默认 42 px、圆角 `--leaf-radius` 10 px、`align-self: center`），说明与无 description 时的简短正文在标题下方 `--leaf-spacing-xs`（4 px，紧凑 3 px）处居中显示并使用基础字号；有居中图标时标题位于关闭按钮下方不额外偏置，无图标时左右对称预留关闭按钮避让；页脚按钮采用等分网格布局（双按钮平分区域，单按钮铺满全宽，极窄屏自动换行堆叠）。
- Modal、Confirm 与 Drawer 的页脚容器均自带 `8 px` 按钮间距（`gap: 8px`），内置取消/确认按钮直接放在页脚容器内，自定义页脚无需额外包裹间距容器。
- Modal 支持通过 `tabs` 在顶部集成 `line` 标签页：有标题时位于标题与说明下方，无标题时替代标题区并在标签栏末端预留关闭按钮避让间距（关闭按钮仍对齐标签栏垂直中心）；标签栏底部始终绘制贯穿全宽的 `1 px` `--leaf-dialog-divider` 分割线，标签页内容与可选共享 `children` 共同放入滚动正文容器内，行为复用 `Tabs` 且隔离独立 `Tabs` 默认参数。
- Confirm 复用 `Modal` 的 `size="mini"` 紧凑确认架构（默认宽 `340 px`、居中图标与标题、无分割线透明等分按钮页脚、字重 500），并移除 `info` 类型与内联错误条：默认 `type="default"` 采用 `--leaf-color-surface-muted` 灰色底座配 `--leaf-color-text` 黑色 `Info` 图标，其余 `success`（无圆圈 `Check`）、`warning`（`TriangleAlert`）与 `danger`（`CircleAlert`，失败弹窗用 `CircleX`）分别消费 `status-label-family` 的减淡语义底色与未加深的基色图标（`--leaf-status-label-background` / `--leaf-status-label-base`），`type="danger"` 同步启用 `danger` 按钮样式；`onConfirm` 失败时不再留在原框内展示红色错误条，而是关闭当前框（返回 `false`）并顺位弹出单按钮 `danger` 失败提示框（仍支持 `icon={null}` 隐藏图标）；`closable` 与 `maskClosable` 默认关闭。

### Drawer

- 抽屉外层遮罩四边保留轻量留白（`--leaf-drawer-offset`，默认跟随 `--leaf-spacing-sm`，即宽松 8 px / 紧凑 6 px），四个方向（`left`、`right`、`top`、`bottom`）均以悬浮面板展示并使用四角统一 `--leaf-radius-xl` 圆角（默认 24 px）。使用普通内容表面与实体 `--leaf-color-border` 外框，不嵌套卡片；标题、内容和页脚沿用与 Modal 统一的对话框浮层内边距（宽松 16 px / 紧凑 12 px，区块间隔 12 / 10 px；支持 `padding?: ContainerPadding` 按整体或分区覆盖），正文独立滚动，标题图标保留带边框的中性圆形底座。标题与描述样式对齐 Modal（标题 16 px / 常规控件字重 `fontWeight` 默认 500 / 行高 22 px，描述 13 px / 行高 18 px / 上间距 4 px），无标题且无 `extra` 时不渲染空标题栏；关闭按钮对齐 Modal（32 px、8 px 内边距、16 px 图标，绝对定位于浮层右上角并与首行标题及内容边界对齐，圆角按同心圆角公式由外框圆角、最小边内缩与边框派生，存在 `extra` 时在其首行与关闭按钮并行对齐并预留避让间距）。
- 支持 `showSwipeHandle?: boolean` 在靠近展开边缘的一侧居中显示 `48 × 4 px` 胶囊拖拽指示条并支持指针拖拽滑动关闭（`bottom` 方向默认开启，其余方向默认关闭并可显式覆写）；显示手柄时对应边缘至少保留 `24 px` 安全内边距以避免遮挡头部或内容。
- 标题、内容与页脚通过留白自然分隔，不绘制头部分隔线或页脚分隔线；页脚保持 `transparent`（延续内容表面），显式 `footerBackground` 覆盖优先。
- Drawer 支持通过 `tabs` 在顶部集成 `line` 标签页（布局与分割线规则对齐 Modal）：有标题时位于标题下方且 `extra` 留在标题行，无标题时替代标题区并将 `extra` 与 `tabs.extra` 一并移至标签栏末端；底部抽屉在无标题且开启 `showSwipeHandle` 时为标签栏与关闭按钮保留顶部 `24 px` 拖拽条安全区。
- 阴影 `shadow-lg`；实心面板保持 `opacity: 1` 纯位移滑入与退出，入场使用空间变化档，退场使用常规档，遮罩与面板同步。

### Popconfirm 与 Notification

- Popconfirm 与 Notification 的语义图标裸放并与标题行对齐。Notification 的关闭操作只占标题行。

### 日期与时间面板

- 日期、时间与范围选择面板默认 `panelVariant="plain"`，使用普通内容面浮层（浅色外观下为白色），不额外嵌套卡片。显式 `panelVariant="card"` 时浮层是灰色画布，日历、时间列、成对面板和预设区使用 medium 圆角的内嵌内容面，页脚直接放在画布上并与内容面对齐。浅色、深色、RTL 和窄屏保持相同外观契约。
- 提交：默认点击外部或 Tab 离开时提交在面板中调整过的有效草稿，只打开再关闭不改变值；Escape 始终放弃。`needConfirm` 改为只由确定按钮（及输入框 Enter）提交。年、季度、月、周与日期区间选好终点即提交并收起。
- 日期与范围浮层宽度独立于外层输入框宽度（单日历固定 `292px`、双日历 `min(600px, calc(100vw - 24px))`），日期格保持 `1:1` 正方形（`width: 100%; height: auto; aspect-ratio: 1`），月 / 季 / 年等粗粒度单元格在网格列中居中并收窄至 `min(100%, 68px)` 保持圆角一致。DatePicker 的 datetime 浮层为一个日历与共享时间列，日历内容网格与 292px 普通日期面板等宽，按外框、画布内缩及内容面边框扣除实际占位；浮层按内容自然宽度排列，时间列宽 84px、时段列宽 96px，最大宽度为 `100vw - 24px`。窄于 620px 时日历与时间上下排列；四列时间按视口适度扩宽，日历仍保持普通面板的内容尺寸。选日保留时间，默认 needConfirm 为 true；移除当前时间与完整草稿预览，页脚保留今天、自定义内容和确定。
- DateRangePicker 的 datetime 模式同样只放一个日历与共享时间列，开始端点击“下一步”，结束端点击“确定”提交整个区间。只有该模式在面板顶部显示开始 / 结束标签，复用内部 TabsControl 默认的 line 样式与标签页语义，不重复完整值；其他日期粒度与纯时间区间不显示端点 Tabs。仅日历区间模式显示两个日历；只有开始值时打开即编辑结束。默认 needConfirm 为 true，Escape / 点击外部放弃。
- 区间悬停预览使用浅色区间底、主题色描边和主题文字色的 `--preview` 单元格，不再借用实心选中样式；编辑结束端时无论是否已有结束值，范围底与预览端点都跟随悬停，离开日历后恢复草稿，不提前提交。强制颜色模式下以系统高亮描边区分。预设位于日历左侧竖排（窄于 620 px 时移到上方横排），悬停或聚焦预览，匹配当前草稿时 `aria-pressed` 并锁定区间底色与主色文字（悬停或按下时不改写已选样式与位置）。`allowEmpty` 的清空端点操作位于页脚。
- 日期、月、季、年选项的网格和单元格内缩均为 0，不留行列间距；悬停为与 Select 行相同的 4% 中性底，范围预览无内层描边，保留键盘焦点轮廓。周模式按 weekStartsOn 悬停整周连续高亮。选中日期保留实心主题色（日历语义例外）。
- 页脚可换行。触屏目标尺寸沿用区域密度规则，不按指针类型自动放大。周起点来自 ConfigProvider `weekStartsOn`，周编号仍按 ISO（取所在周内的星期四）。
- 页脚内置的“今天”“当前时间”和清空端点等次要操作使用 small 描边按钮；“确定”保留 small 实底按钮。预设列表和使用者通过 `renderExtraFooter` 传入的内容不受此规则改写。

### Calendar

- 公开 Calendar 是独立实现，不复用浮层 CalendarPanel。完整布局参考 macOS 日历：粗体月份 + 常规字重年份作为标题，行尾为“月 / 年”分段控件与“‹ 今天 ›”按钮组。月视图使用 `divider` 细线网格，数字在格子顶部尾端，每月 1 日带月份缩写；年视图为 4 / 3 / 2 列迷你月历。
- 行尾“月 / 年”分段控件（`.leaf-calendar-view__segmented`）使用 `--leaf-segmented-background`（即 `--leaf-color-surface-muted`）与 `1px solid transparent`（`--leaf-segmented-border`）外框，选中段使用 `--leaf-segmented-selected-background`（`--leaf-color-surface`）、`--leaf-color-text` 文字与 `--leaf-shadow-xs` 轻阴影，未选中段按下时填充 `--leaf-color-option-hover`。
- 选中日期是实心 `primary` 胶囊配 `on-primary` 文字；今天只用主题色粗体数字，不加底色或描边；悬停使用中性浅底，日历格按下加深中性底色而不做缩放。`cellRender` 内容位于数字下方，单行省略。容器窄于 560px 时用单字母星期并居中数字。
- 紧凑日历宽 296px，日期为 30px 圆形目标，标题按钮展开月份选择。DatePicker 与 DateRangePicker 浮层继续复用紧凑 CalendarPanel，外观不受公开 Calendar 影响。

### Card

- 卡片外层无边框。默认 `plain` 使用普通内容面与轻阴影，适用于白色和浅灰色画布。`muted` 使用无阴影的柔和内容面，适用于白色画布。两种外观都随明暗主题切换，组件和全局表面阴影设置优先。悬停时保持静止。
- `size` 为 small / default / large：内边距默认 `16 / 20 / 24 px`（基于 `var(--leaf-spacing) * 2 / 2.5 / 3`），标题文字 `14 / 16 / 18 px`（行高 `20 / 22 / 24 px`），标题颜色使用 `--leaf-color-text`（浅色 `#0d0d0d`，深色 `#f5f5f5`）；`theme.components.Card.color` 可显式覆盖。`sm / md` 标题使用 `fontWeight`（默认 500），`lg` 标题使用 `headingWeight`（默认 700）；描述使用 `13 px` 次要文字并在标题下方间隔 `2 px`，头部操作垂直居中对齐；页脚默认透明无分割线、按留白自然衔接（正文下方 `0 var(--leaf-card-padding) var(--leaf-card-padding)`，仅封面或无正文标签栏后补足四周 `var(--leaf-card-padding)`）。保留 `padding?: ContainerPadding`（`number | string | 'none' | { header?, body?, footer? }`）按整体或分区独立覆盖内边距；显式组件内边距与页脚背景覆盖优先。
- 标题与页脚约定：标题栏下方和页脚顶部均不默认绘制分隔线；内容分区通过留白组织。
- 内嵌 Tabs 跟随 Card 尺寸，除非显式覆盖；子控件保持各自尺寸。

### Card 内嵌标签页

- 通过 `tabs` 配置集成顶部 line 标签。有标题时，导航位于标题和描述下方，中间无分割线；无标题时，导航替代标题区域，Card 操作移到行尾。
- 标签尺寸默认跟随 Card 尺寸，除非显式设置；高度、字号、内边距、项间距与独立的同尺寸 line Tabs 一致，Card 不再增减标签高度，也不根据标题行设置最小高度。
- 一条全宽分割线贯穿整个标签栏（包括操作区），沿用 Card 分区线颜色；选中下划线覆盖在该分割线上，厚度与独立 line 标签一致。标签栏与面板对齐 Card 内容边；面板内缩与页眉表面继承 Card token。页脚保持间距式处理。
- 复用 Tabs 的导航、溢出、内容保留与动画，不另建标签状态；loading 只替换面板内容，导航保持挂载。

### CardTitle

- 在 Card 外复用 Card 标题排版，不加表面或内边距。small / default / large 与 Card 标题一致（默认基础字号下 14 / 16 / 18 px，`sm / md` 使用常规控件字重默认 500，`lg` 使用强标题字重默认 700，描述与操作对齐 Card 标题区）。
- Card 与 CardTitle 默认都是 h3，除非文档大纲需要，调用方不指定 level。`description` 位于标题下方，`extra` 位于行尾，与 Card 标题区一致。
- Card 自己决定内部标题尺寸，不消费独立 CardTitle 的默认参数；用户传入的 CardTitle 元素仍读取区域默认值。

### Table

- 仅保留单一简洁表格结构（由 `@ifhover/leaf-ui` 主入口直接导出，零 `@tanstack/react-table` 依赖）：默认内容表面仅顶部使用基础圆角（默认 8px），无外层框和外阴影；固定列在横向滚动悬空时（未贴合对应边缘且未因固定总宽超出视口而回退），由内侧边界展示参考 Ant Design 的柔和内阴影（左侧固定列展示于右侧边缘，右侧固定列展示于左侧边缘，随 RTL 方向镜像；固定列总宽超过视口回退时输出开发期警告）。表头采用优先读取 `--leaf-component-table-header-background`、其次回退至表面混入 `surface-muted` 的浅灰底（`subtle-action-background`）、常规正文色 `--leaf-table-text`（保留 `--leaf-component-table-color` 组件覆盖）与可配置的 `headerFontWeight` 字重（两种尺寸均跟随控件字重，默认 `500`）；非末列且非工具列的列头右侧默认显示 `1px × 1.6em` 居中短竖分隔线（`--leaf-table-header-split`，可通过 `headerSplit={false}` 隐藏），悬停或排序时隐藏短竖线且列头切换为 `--leaf-color-surface-muted`（排序表体列使用表头浅灰底）。表头短竖线比行间分隔线更清晰，配色遵循[表格用色规范](COLOR-SYSTEM.md#内容表面与动作)。`bordered` 由表格容器绘制四边和四角，单元格绘制内部网格线，同时隐藏表头短竖分隔线。未设置 `maxHeight` 时仅开启横向滚动并收紧末行固定阴影底边以杜绝纵向微滚动；支持原生 `rowGroup` 横跨整表的横向吸顶分组标题行。标题、标签栏与筛选工具栏由外部使用 `Card`、`CardTitle`、`Tabs` 等组件自由组合，不由表格组件重复承载。
- 尺寸仅保留 `sm | md`（默认 `size="md"`，运行时传入非 `sm` 值统一回退到 `md`），使用基础字号（默认 14px）、约 1.5714 倍行高（默认 22px）与等宽数字 `tabular-nums`，表头字重与尺寸独立；`sm / md` 的上下内边距为 `8 / 12px`，水平内边距为 `12 / 16px`，单行正文与表头高度为 `39 / 47px`。表头始终固定且不可关闭；高度受限的 flex 布局收缩表体视口。固定列、展开详情行、树形子行和虚拟行共用一个原生 table；列配置 `ellipsis` 时启用单行省略并在未固定列宽时自动切换固定布局以约束列宽（配置数字 `minWidth` 时初始按不少于该宽度参与弹性分配）。
- 排序表头右侧放置上下双三角排序图标（`.leaf-table__sort-icons`），激活排序三角高亮为 `--leaf-color-primary`；调整列宽时直接复用列头右侧原有分割线（`.leaf-table__resize` 作为透明交互热区，静止态不新增额外拖拽指示条），悬停、聚焦及拖拽时将其高亮为 `--leaf-color-primary`。默认显示细行分割线，包括末行；设置 `striped` 后省略所有表体与表尾横向分割线，并从第二行数据开始展示基于 `2% --leaf-table-text` 的浅灰交替背景（`bordered` 下同样隐藏内部横向分割线）。详情行与虚拟占位行不影响条纹奇偶。选择列与独立展开列左对齐、右内边距归零，并通过独立的 `--leaf-table-utility-padding-start`（默认承接 `--leaf-table-edge-start`）与首业务列数据内边距解耦，存在起始固定列时随起始侧同步固定；纯树形数据在首业务列内联展开按钮并按层缩进（默认每层 `16px`），无子行节点自动占位对齐。
- 普通行悬停基于 `2% --leaf-table-text` 混合浅灰底；选中行复用相同的 `2%` 浅灰底，且已选中行悬停时保持颜色不变。展开操作复用内部小号纯图标文字操作（`ButtonControl` `text` 形态）及其中性反馈；空数据与加载失败状态在传入文本或空值时复用 `Result` 组件渲染，传入任意有效 React 元素时直接原样渲染。显式组件状态覆盖优先。
- 默认内容布局填满容器；尺寸布局遵循固定列宽与弹性分配（`flex` + `minWidth` / `maxWidth`），全部固定或达到最大宽度时允许右侧留白。内容区域的最小宽度只是下限。
- `variant="card"` 将表头、表体和分页栏放在同一个圆角内容面上，由最外层容器绘制一次轻投影。表头默认沿用表体底色，显式表头背景优先。分页栏两侧与首末列的内容边缘对齐，已知总条数时默认在起始侧显示总数，翻页控件靠末端排列。
- 自动分页在默认每页条数下隐藏单页控件。主动调整条数后保留翻页入口。显式传入分页对象时由 `hideOnSinglePage` 控制。
- 内部结构与实现见 [Table 实现说明](packages/react/src/table/README.md)。

### FileList

- 文件条目和空状态默认无边框。普通容器内使用 `surface-muted`，与 `Card variant="muted"` 同色。浅灰容器内使用 `surface`。最近一层 Card 或标注 `data-leaf-surface` 的容器决定底色，显式 FileList 背景覆盖优先。条目保留 `--leaf-radius-md` 圆角，文本和缩略图间距为 `--leaf-spacing-sm`，图片网格默认间距 12px。
- `text` 与 `picture` 都在首行显示文件名，第二行显示类型、可选大小和状态。图标或缩略图与文件信息垂直居中，操作靠行末对齐，空间不足时换行。上传失败原因紧跟状态文字，空间不足时省略。移除失败的提示位于对应文件的信息列下方。文件图标使用弱文字色的折角纸张轮廓，左下角以小色块和符号标识格式，未知类型只显示纸张轮廓。类型配色独立于上传状态，图块使用外层容器底色。状态文字使用对应的语义文字色。
- 上传时，条目背景从左侧填充至 `percent` 对应的位置，细小的方形粒子在填充区域内沿曲线向进度边缘流动。背景与可见百分比根据进度上报的间隔和增量同步缓动，进度语义即时反映上报值。持续推进时，波峰沿边缘上下游移，随速度增加而前伸、收尖，减速或停顿时回弹并逐渐平复。文件名、元信息与错误提示按文字宽度对背后的粒子应用局部高斯模糊。`picture-card` 只在封面下方的信息区显示进度背景。成功时填满并转为成功色，失败时在原进度转为危险色，随后淡出。状态和操作即时更新，退场期间保留文字背景模糊。减少动态效果时像素静止，结束时直接移除。强制颜色模式下用百分比文字显示进度。所有模式保留进度语义。
- `picture-card` 的正方形媒体区贴合顶部内圆角，无图时显示类型图标和扩展名。文件名独占一行，底部元信息与操作允许换行。缩略图和图片卡片封面与预览按钮共用同一个操作，在键盘导航中只占一处焦点。预览、下载、移除和 Upload 操作使用方形按钮，悬停或聚焦时从弱文字色切换到正文色，移除操作使用危险文字色。空状态使用中性回形针图块。

### 图片预览

- 对外通过 `useImagePreview` 打开预览，页面内的图片使用原生 `img`。FileList 和 Upload 共用同一查看器。预览遮罩和无边框卡片共用 `surface` 底色，顶部显示图片标题、组内位置、可选下载和关闭按钮。大图在 `surface-muted` 底色上按原比例完整呈现。
- 仅图片组在大图下方显示一行方形缩略图与两端的切换箭头。当前缩略图用正文色外框标记，切换时保持可见。点击缩略图、使用箭头、键盘左右键或触屏横滑均可切图，首尾循环。隐藏缩略图时保留切换箭头。
- 打开时卡片与图片并行加载。切图时保留当前画面，目标图片解码完成后在下层显示，上层旧图按 `--leaf-motion-slow` 淡出。不同尺寸的图片切换时，预览框宽高与淡化同步过渡。关闭动效或系统要求减少动效时，目标图就绪后直接切换。Escape、关闭按钮和遮罩均可关闭预览，关闭后焦点返回触发元素。
- 查看器继承调用区域的语言、方向、主题与浮层层级。稳定显示时保留一张大图和最多 11 张邻近缩略图。切换中只额外保留淡出的旧图与最新请求的待显示图片。当前图载入后低优先级预载相邻原图。

### 其他复合表面

- Form 的 `settings` 布局左侧标签列使用 `labelWidth`，右侧控件列默认占用扣除列间距后的剩余宽度；可通过 `settingsControlWidth` 按表单或字段覆盖为固定宽度。控件默认左对齐，也可按表单或字段切换为右对齐。标签和说明与控件顶部对齐；只有标签且右侧是单行控件时，标签保留一个控件高度并在该高度内垂直居中；窄容器仍改为上下排列。
- `Collapse`（`bordered` 外框及 `variant="separated"` 独立卡片）外框统一使用 `--leaf-color-border` 保持纯白边界清晰，`Collapse`（`bordered` 形态）使用共享轻投影与 `10 / 12 / 14px`（`sm / md / lg`）容器圆角；`Collapse` 默认分割线样式（`variant="default"`，无外框透明底）使用 `1px` `--leaf-color-divider` 隔断条目；触发头采用“可选前置 `icon` + `label` 标题（`sm / md / lg` 对应 `14 / 16 / 18px`）与可选 `description` 副标题 + 右侧指示器（`chevron` 180° 翻转或 `plus` 45° 旋转）”，触发头悬停仅加深指示器颜色而保持表面静止；触发头无框时使用 `6px` `--leaf-control-radius-sm` 焦点圆角，内容展开保持 `grid-template-rows` 与平移动效，组件圆角与内容绘制作用到可见表面。
- 窄屏下 Form 按自身容器宽度响应。
- Checkbox、Radio 和对应 Group 的 `render` 接收状态、文字、补充信息和可摆放的 `indicator`。`renderIndicator` 可替换指示图标，默认继承当前状态颜色。原生输入保留在 label 内，负责焦点、键盘交互和表单提交。
- Alert 仅保留 `default`、`success`、`warning` 与 `danger`（`error` 为兼容别名，移除 `info`）：默认 `default` 采用 shadcn 风格的白底（`--leaf-color-surface`）、`1px` `--leaf-color-border` 边框与 `--leaf-color-text` 黑字/图标；其余语义状态采用 `1px` 语义淡色边框（`25%` 反馈基色混入 `--leaf-color-border`）与减淡浅底（`50%` 对应状态 `*-soft` 混入当前表面），图标与 `14px`（`500` 字重）标题均消费对应状态深化文字色（`status-ink-family`，即 `*-ink`）；统一使用基础圆角（`--leaf-radius`，与输入框一致）与统一内边距（`10px 12px`，有无描述一致），带描述时收紧描述间距（`4px`），内置图标与关闭图标为 `16px / 14px`。显式组件颜色、背景、边框、圆角和内边距覆盖优先，保留播报 role。
- Result 沿用 shadcn Empty 式的紧凑居中排版（仅保留单一紧凑尺寸，不提供 `size` 参数与 `info` 状态）：所有状态的非图片图标均无边框，放入 `40 px` 圆角方框底座（使用基础圆角 `--leaf-radius` 默认 `10 px`、内部 `20 px` 图标），`empty` 使用 `--leaf-color-surface-muted` 浅灰底配 `--leaf-color-text` 黑色/正文色图标（Windows 强制颜色模式下补回 `CanvasText` 细框），`success` / `warning` / `danger`（`error` 为兼容别名）与 `Confirm` 一致消费 `status-label-family`（`*-soft` 减淡底与未加深基色 `--leaf-status-label-base` 图标）；自定义 `<img>` 图标不套底座。图标下方留白 `--leaf-spacing-md`（16 px），标题使用大号文字 `16 px`（`--leaf-font-size-lg` / `--leaf-line-height-lg`），紧随其后的描述使用小号文字 `13 px`（`--leaf-font-size-sm` / `--leaf-line-height-sm`），标题与描述间距 `--leaf-spacing-sm`（8 px），补充内容盒带 `1 px` `--leaf-color-border` 与 medium 圆角并与上方保持 `--leaf-spacing-lg`（24 px）上间距，操作区统一保持 `--leaf-spacing-md`（16 px）上间距。
- Scrollbar 默认覆盖内容，悬停、滚动或键盘聚焦时淡入。鼠标离开容器立即开始淡出，拖动期间始终可见，在容器外松手后淡出。滑块默认宽 4 px，`size="sm"` 宽 3 px，轨道命中宽度分别为 8 px 和 6 px。悬停或拖动时滑块轻微加深，沿用容器光标。拖动保留输入焦点。
- Scrollbar 的 persistent 使轨道常驻并按 orientation 为对应轴预留独立空间；scrollbar="always" 仍是常显覆盖式，hidden 优先隐藏并不预留。时间列统一使用 persistent，避免遮挡数值与勾选。

### 共享灰色底板

- 显式 card 型日期选择器画布与 `Segmented Tabs`、`Calendar` 视图分段轨道直接共用 `--leaf-color-surface-muted`。显式 `mutedSurfaceColor` 在这些画布上绘制完全相同的颜色，不再与边框或表面混合。
- Segmented Tabs 选中滑块、`Modal` / `Confirm` / `Drawer` 分区页脚和内嵌内容面使用 `--leaf-color-surface`（或 `transparent`）净白表面；`Segmented Tabs` 与 `Calendar` 视图分段外轨使用 `--leaf-color-surface-muted` 浅灰底；显式组件覆盖与嵌套主题优先。

### Upload、ColorPicker、InputOTP 与 Slider

- ColorPicker 显示颜色文字时，HEX / RGB / HSL / 渐变模式默认宽度分别为 144 / 272 / 296 / 160px，透明度变化不改变宽度；显式 style.width 优先，最大宽度不超过容器。不显示文字时保持当前尺寸的方形色块控件，清除操作额外预留空间。格式切换复用内部 segmented Tabs。
- Upload 的文件选择按钮、拖拽区和 AvatarUpload 头像入口默认使用轻阴影，`variant="outline"` 显示原有边框。`variant="muted"` 静止时使用浅灰字段的底色和透明边框，悬停、按下和拖入时共用字段的两档底色。键盘聚焦显示中性轮廓。浅灰拖拽区内的图标底座使用 `surface`。
- Upload 增删文件时，上传区高度随列表展开或收起，包含首项加入和末项移除。描边款的拖拽图标徽标（`.leaf-upload__symbol`）使用 `--leaf-color-surface` 白色圆形底座配细边框与 `--leaf-shadow-xs`（悬停 / 拖拽时切至 `--leaf-color-surface-muted` 与 `--leaf-color-text`，拖拽区外框切为 `--leaf-color-text-muted` 配 `--leaf-color-surface-muted` 浅灰底）；ColorPicker 色块 / 预设保持几何稳定。
- AvatarUpload 使用 128px 的圆角方形上传入口。描边款使用虚线边框，初始底色为 `--leaf-color-surface`，显示加号和上传文字，悬停切换 `--leaf-color-border-hover` 边框、按下切换为 `--leaf-color-text-muted` 边框与 `--leaf-color-surface-muted` 浅灰底（不做按压缩放），校验期间以转圈图标替换加号。上传时，头像随进度从底部向上逐渐显现，图片粒子从上方不同位置沿弧线向下飘落到波面，媒体遮罩显示状态和同步缓动的百分比。减少动态效果时按上报进度静态显示。成功后图片铺满并淡出进度遮罩；悬停或键盘聚焦时显示深色媒体遮罩与白色“重新上传”文字。禁用时不可操作，失败后显示错误并允许重新选择。
- InputOTP 悬停保持各格原有边框，默认款和描边款的激活格使用 `--leaf-color-primary` 边框和共享 2px 10% 半透明外环，浅灰款激活格与选区沿用浅灰字段的聚焦底色和键盘轮廓，校验状态沿用 `danger` / `warning`；Slider 滑块仅在 `:focus-visible` 键盘聚焦时显示 3px `accent-halo-focus-color` 聚焦环，悬停不放大、拖拽仅加深描边至 `--leaf-color-primary-active` 而不缩滑块也不扩张大光晕；Progress 默认 `active={false}`（需循环扫光时显式传入 `active`）。

## 配置

- ConfigProvider 是唯一配置入口。基色、圆角和高度派生相关几何；高级 `dividerColor`、组件 `borderColor`、`headerBackground`、`footerBackground` 提供选择性覆盖。CSS 变量是应用样式的消费点。
- 实心操作与勾选标记保持纯色；单行控件保持 34px 基础高度。

## 验收

本文维护视觉与交互契约，不另设浏览器矩阵、逐页截图或全量人工检查要求；基础检查、实际效果确认与按需排障统一遵循 [质量验收：当前规则](packages/react/QUALITY.md#当前验收规则)。`history/` 下的记录只证明当时的覆盖范围，不是现行规则。待发布的兼容性变化记录在 [待发布迁移](MIGRATION-PENDING.md)。
