---
sidebar: placeholder
footer: false
---

# Changelog

Features, improvements and fixes included in each npm release.

## 0.32.0 - 2027-01-02

### Appearance

- Inputs, selectors, date and time pickers, one-time code fields and upload controls return to a thin border by default. The resting shadow is gone. The border has slightly more contrast in both light and dark themes.
- The `muted` variant keeps its flat gray fill. Inputs and selectors show focus feedback when focused or expanded. Errors and warnings use their respective status colors.

### Migration

- The `shadow` field variant has been removed. Remove `variant="shadow"` from component instances and ConfigProvider defaults, or switch to `variant="outline"`. For InputNumber, use the `fieldVariant` prop.
- To customize a field’s shadow, set `shadow` for the corresponding component in `theme.components`.

## 0.31.0 - 2027-01-01

### Appearance

- White inputs and cards use a subtle shadow on both white and light gray backgrounds. DataCard, card-style tables and bordered Collapse panels share the same shadow.
- Muted cards and form controls use a flat gray fill. Fields that turn gray when disabled also lose their resting shadow. Keyboard focus and validation indicators remain visible.

### Migration

- The default appearance for inputs, selectors, date and time pickers, one-time code fields and upload controls changes from `outline` to `shadow`. To keep the previous border, set `variant="outline"` on each instance or in the corresponding ConfigProvider defaults. For InputNumber, set `fieldVariant="outline"`.
- Card removes `variant="outline"`, `bordered` and `shadow`. Remove these settings from Card instances and from `components.Card` in ConfigProvider. The default `plain` surface has a subtle shadow. Use `variant="muted"` for a flat gray surface.

## 0.30.0 - 2027-01-01

### Features and improvements

- **DataCard** pairs a metric with a percentage change or a chart. A finite `change` takes precedence over `chart`. Import it from the package root or `@ifhover/leaf-ui/data-card`. Set `theme.components.DataCard.mutedColor` to style the description, supporting value text and extra content.
- **Form controls**. Input, Select, Upload and related controls support a gray fill with `variant="muted"`. Use `fieldVariant="muted"` for InputNumber.
- **Image retries and upload queues**. Avatar, AvatarUpload and FileList retry failed images when you switch back to their URL. Upload continues processing the queue after a waiting file is removed from a controlled list or an active upload is cancelled. After a form reset, you can select new files while the previous batch is still being validated.
- **Files and uploads**. FileList and Upload adapt each file's background to its container. Each item shows file details, failure messages and a particle progress indicator with a percentage. Upload animates height changes when files are added or removed. AvatarUpload reveals the image as the upload progresses. Report progress through `onProgress` in custom requests.
- **Avatars and tables**. Avatar supports badges and corner radii. AvatarGroup adds tilted frames. Table adds a card layout and rounds the outer border of bordered tables. Use `theme.components.Table.borderColor` to adjust header dividers or `headerSplit={false}` to hide them.
- **Buttons and selection**. Outline buttons fade their shadow on hover while retaining the resting border. Pressed fills and borders are lighter. ButtonGroup uses a lighter hover fill, and `ghost` uses a neutral fill with the body text color. Select, Cascader and TreeSelect use a muted fill for selected rows. Cascader keeps existing column widths when expanding and scrolls horizontally when space is limited.
- **Inputs and motion**. Fixed text alignment after clearing single-line multiple selections in Select and TreeSelect. InputOTP keeps its cell backgrounds on hover. Fast, standard and spatial transitions share `theme.tokens.motionDuration` and `motionEasing`.
- The docs refresh component previews, examples and the homepage, where you can click the animated background to feed the fish.

### Migration notes

- **Five components removed**. Remove imports, types, regional defaults and locale keys for Splitter, Descriptions, LoadingBar, LoadingBarProvider, useLoadingBar, Transfer and Rate. Remove `/splitter`, `/descriptions`, `/loading-bar`, `/transfer` and `/rate` subpath and `/style.css` imports. Use CSS Grid for split layouts, `dl` for field details and Progress for task progress. Combine two CheckboxGroups and move buttons for transfers. Use RadioGroup for ratings and handle half steps and clearing in your app.
- **Steps** displays progress only. Update `current` from external buttons. Remove `onChange`, `items[].disabled`, `variant`, `progressDot` and the `warning` status from instances and ConfigProvider defaults. Horizontal steps center titles above equal segments. Pass numbers to `items[].icon` for numbering. Vertical steps show numbers by default and add a check to completed icons. `percent` appears under the current step and `skipped` hides the description.
- **Card** defaults to `plain`. Use `variant="outline"` or `components={{ Card: { variant: 'outline' } }}` to restore borders, or set `bordered` directly. Remove `selected` from instances and defaults, and remove `.leaf-card--selected` from styles. Use Radio or Checkbox for selection.
- **Image previews**. useImagePreview, FileList and Upload share a viewer with thumbnails and navigation arrows. Zoom, original size, pan, rotation, flip, reset and related gestures have been removed. Connect a custom viewer through `onPreview` for image transforms. Allow space for wrapping in fixed-height lists. Mark muted containers with `data-leaf-surface="muted"`.
- **AvatarGroup** now clips `shape="square"` avatars to rounded squares. Use `shape="circle"` for circles. Images and fallbacks now sit in an inner frame. Migrate direct-child image styles to `imageProps`.
- **Tooltip and LinkButton**. Tooltip defaults `enterDelay` and `leaveDelay` to `0`. Set both to `100` for the previous timing. Primary links use the theme color. Set `theme.components.LinkButton.color` to `var(--leaf-color-primary-ink)` for the previous contrast.

## 0.29.0 - 2026-12-30

### Features and improvements

- **Table column filters**. Set `filters` on a column to open a filter panel from its header. Filters support multiple selections, controlled state, custom matching, and server-side filtering.
- **Custom Radio and Checkbox rendering**. Use `render` on a single option or a group to arrange the label, description, and selection indicator. Use `renderIndicator` to replace just the indicator. Hovering an option highlights its outline in the primary color.
- Button, ButtonGroupItem, and LinkButton icons now measure 12, 14, or 16px depending on size. Outline buttons use neutral hover and pressed colors, and ghost buttons use lighter backgrounds. Selected line Tabs use the primary color for both labels and counts.
- Steps uses red-orange for completed steps and the primary color for the current step. The `variant="neutral"` and `variant="primary"` options remain available.
- Scrollbar thumbs are thinner and lighter, darken on hover or drag, and stay visible while dragging outside the container. They fade out on release. Set `scrollbar="always"` or `persistent` for continuous visibility.
- Updated the documentation navigation, sidebar, component examples, and design resources.

### Migration notes

- **Radio, Checkbox, and their groups** removed `variant`, the card grid `columns` prop, and the `ChoiceColumns` and `ChoiceBreakpoint` types. Remove these props from components and ConfigProvider defaults. Place the `indicator` provided by `render` in your layout and define grid columns in CSS.
- **Menu** removed `variant` and the `raised` and `primary` presets. Remove `components.Menu.variant` as well. To style selected items, pass the same class to `className` and `popupClassName` and set `--leaf-menu-selected-color`, `--leaf-menu-selected-background`, `--leaf-menu-selected-border`, and `--leaf-menu-selected-shadow` on it. The former `--leaf-color-primary-alpha-4` variable has been removed.
- Default control height changed from 36px to 34px. Compact controls are 32px tall. The base radius changed from 10px to 8px, with 12px for regular cards and 16px for dialogs and drawers. Adjust fixed layouts using `theme.controlHeight`, `theme.borderRadius`, or component theme overrides.
- **Table** single-line rows changed from 55px to 47px at regular density and measure 39px at compact density. Update custom virtual row estimates. Headers use weight 500 by default. Set `headerFontWeight` to 600 or 400 to restore the previous weights. Default pagination hides on a single page. Use `pagination={{ hideOnSinglePage: false }}` to keep it visible. Pagination marks the current page with a neutral fill and bold text.
- **Card** uses a border by default. Pass `shadow` to restore the light shadow. Explicit theme shadows take precedence, and `shadow={false}` disables the shadow.
- **Modal and Confirm** now reserve at least 80px above the dialog, up from 24px, and 24px below it. This reduces maximum height by 56px to leave room for a single-line Message.
- The new `--leaf-color-primary-ink` variable supplies readable brand text for LinkButton, ghost buttons, and primary status labels. Link interaction colors account for surface contrast. Solid fills use the base primary color. Use component theme overrides to specify text colors.

## 0.28.1 - 2026-12-20

### License changes

- **Switched to the `MITNC-1.0` license**: Updated the repository, `@ifhover/leaf-ui` (`0.28.1`), `@ifhover/leaf-ui-mobile` (`0.4.1`), and both Agent Skills (`leaf-ui` `2.0.1`, `leaf-ui-mobile` `1.2.1`) from MIT to the `MIT + NO CLAUDE License (MITNC-1.0)` (`LicenseRef-MITNC-1.0`), along with `LICENSE` files, `package.json` metadata, and README notices. Existing licenses for third-party dependencies and bundled fonts remain unchanged.

## 0.28.0 - 2026-12-17

### Features

- `@ifhover/leaf-ui-mobile` (`0.4.0`): Added automatic per-component browser styles and standalone `./<component>/style.css` / `./styles/foundation.css` exports so browser builds load only base tokens and used component CSS on demand (while keeping `@ifhover/leaf-ui-mobile/style.css` compatible).

### Improvements and fixes

- **Significant bundle and npm package size reductions**: Extracted shared `dialog-sections` CSS slices between `Modal` and `Drawer`; converted the 59 `./<component>/style.css` entries into lightweight `@import` compositions over `foundation.css` and `components/*.css`, cutting `@ifhover/leaf-ui` unpacked package size nearly in half.
- **Lazy-loaded imperative overlay hosts and extended locale packs**: Deferred `Confirm`, `Message`, and `Notification` overlay host renderers and their stylesheets until first use (with region-scoped preloading on hook usage); switched `zh-TW`, `ja-JP`, and `ko-KR` locale packs to on-demand dynamic loading, sharply reducing initial JS and CSS for `ConfigProvider`.
- **Documentation search and licensing updates**: Rebuilt the docs search dialog with Leaf UI `Modal` / `Input` and search model unit tests; added MIT `LICENSE` files and `license` metadata to the repository and both packages; updated the `@ifhover/leaf-ui-mobile` Agent Skill to `1.2.0`.

### Breaking changes and migration

- **ESM-only distribution (CommonJS removed)**: `@ifhover/leaf-ui` (`0.28.0`) and `@ifhover/leaf-ui-mobile` (`0.4.0`) no longer publish `dist/cjs` or `require` export conditions. Use ESM `import` in Node scripts and Tailwind configs (for example, `import leafPreset from '@ifhover/leaf-ui/tailwind'`).
- **Built-in Noto Sans SC font is now opt-in**: Default foundation, full, and component stylesheets no longer auto-import Noto Sans SC subsets (saving ~93 KB of CSS and 4.29 MB of font assets by default). The default font stack still reserves `'Noto Sans SC Variable'`; add `import '@ifhover/leaf-ui/fonts.css'` at your application entry to keep self-hosted Noto Sans SC slices.
- **Explicit locale pack import for synchronous SSR in `zh-TW` / `ja-JP` / `ko-KR`**: `ConfigProvider` bundles `zh-CN` and `en-US` synchronously while loading `zh-TW`, `ja-JP`, and `ko-KR` on demand in the browser. For synchronous SSR or zero-flash first paint in those locales, import `@ifhover/leaf-ui/locales/<tag>.json` and pass it via `translations={{ [tag]: pack }}`.

## 0.27.0 - 2026-12-13

### Features

- `@ifhover/leaf-ui`: Added `labelPlacement` (supporting `vertical`), `variant` (supporting `primary`), and `warning` / `skipped` step statuses to `Steps`.
- `@ifhover/leaf-ui-mobile` (`0.3.0`): Added 8 mobile components: `Segmented`, `SpinLoading`, `Skeleton`, `Collapse`, `NoticeBar`, `Avatar`, `Checkbox`, and `Steps`.
- `@ifhover/leaf-ui-mobile` (`0.3.0`): Added `fullScreen`, `title`, `subtitle`, `header`, `footer`, and `headerBordered` to `Popup`; `trailingIcon` to `Button`; `bordered` card mode to `Form`; `subtitle`, `allowClear`, `clearText`, `onClear`, `footer`, and `zIndex` to `Calendar`; and `onReject` (for `accept`, `maxSize`, `maxCount`), `onUploadError`, `hint`, and `AbortSignal` cancellation to `ImageUploader`.

### Improvements and fixes

- `@ifhover/leaf-ui-mobile` (`0.3.0`): Added shared overlay stack management with auto-incrementing `z-index`, topmost-only `Escape` handling, and optional `zIndex` across `Popup`, `Confirm`, `ImagePreview`, `Toast`, `Picker`, `DatePicker`, and `ActionSheet`; fixed `Button` multi-icon content layout and caught errors from `beforeUpload` in `ImageUploader`.

## 0.26.1 - 2026-12-10

### Improvements and fixes

- **Unified mobile documentation and cross-site navigation**: Integrated `@ifhover/leaf-ui-mobile` docs and interactive demos under the same-origin `/mobile/` subpath with a mobile link in the desktop top bar; removed multi-version switching to always publish and serve the latest docs.
- **Updated AI docs and Agent Skills**: Upgraded the `@ifhover/leaf-ui` skill to `2.0.0` (querying the latest online docs by default) and added the `@ifhover/leaf-ui-mobile` skill along with mobile AI documentation exports.
- **Dual-package release and CI workflow updates**: Updated release verification for the unified single-version documentation site and added CI testing, build, and automated publishing workflows for the mobile package.

## 0.26.0 - 2026-12-09

### Features

- **`Button` `loadingMode` layout option**: Added `ButtonLoadingMode` (`'overlay' | 'inline'`) and `loadingMode` to `Button`; `'overlay'` (now the default) centers the spinner over the button while preserving its width, and `'inline'` places the spinner before the label with smooth width transition (icon-only sizes always stay in `'overlay'`).

### Improvements and fixes

- **`Modal`, `Drawer`, and `Confirm` motion and scroll-lock refinements**: Updated dialog entrance/exit transitions to an in-place scale and soft focus blur using the overshoot-free `cubic-bezier(0.32, 0.72, 0, 1)` curve (omitting scale/blur under reduced motion) alongside tighter header spacing; compensated scrollbar width during dialog scroll locking to avoid layout width shifts; derived close button radii concentrically from the dialog frame.
- **`Select` popup option height and multi-select tag geometry**: Decoupled default dropdown option height to `--leaf-density-option-height` instead of matching the outer field control height; aligned multiple-selection tag sizing, start padding, and single-row overflow presentation.
- **Documentation reading experience and gallery refresh**: Refined the floating sidebar surface with `24px` corners, crisp inner highlight border, and subtle elevation alongside a unified sidebar search pill; lowered heading font weights, tightened article width, streamlined the desktop reading top bar with elevated utility buttons, and upgraded example stages with `24px` radii, taller showcase padding, and clean surface code views.

### Breaking changes and migration

- **Removed 19 low-utility components and the `ResizablePanels` alias**: Removed `Anchor` / `Affix`, `BackTop`, `Carousel`, `Empty`, `ErrorBoundary`, `FloatButton` / `FloatButtonGroup` / `FAB`, `Grid` / `Row` / `Col` / `GridBreakpoint`, `InfiniteScroll`, `InputMask`, `Layout` / `LayoutHeader` / `LayoutSider` / `LayoutContent` / `LayoutFooter`, `Masonry`, `Mentions`, `QRCode`, `ScrollArea`, `Space`, `Statistic` / `Countdown`, `Timeline`, `Tour`, `Typography` / `Text` / `Title` / `Paragraph`, and the `ResizablePanels` alias (including their subpath exports, `LeafComponentDefaults` keys, and locale groups `backTop`, `carousel`, `errorBoundary`, `floatButton`, `infiniteScroll`, `layout`, `qrCode`, `tour`, `typography`), along with runtime dependencies `qrcode.react` and `react-imask`. Migrate to the retained equivalents: `Flex` instead of `Space`, `Scrollbar` instead of `ScrollArea`, `Result` (default `status="empty"`) instead of `Empty`, `Splitter` instead of `ResizablePanels`, and `Flex` or native HTML/CSS instead of `Grid`, `Layout`, and `Typography`; `Rate` and all core components remain available.
- **`Select` multiple mode stays single-line by default**: Changed `Select` `tagWrap` default from `true` to `false` (collapsing overflowing tags into `+N` on a single row); pass `tagWrap` explicitly to wrap selected tags across lines.
- **`Button` preserves width while loading by default**: Changed default `Button` loading behavior to centered overlay (`loadingMode="overlay"`) so loading does not shift surrounding layout width; pass `loadingMode="inline"` (or configure `components={{ Button: { loadingMode: 'inline' } }}` on `ConfigProvider`) to restore inline leading spinners with smooth width transition.
- **Concentric close button radius in dialogs**: Derived close button corners in `Modal`, `Drawer`, and `Confirm` concentrically from the dialog frame radius, inset, and border width instead of a fixed `--leaf-radius`.

## 0.25.0 - 2026-12-07

### Features

- **Standalone `LinkButton` component and subpath exports**: Added `LinkButton` (exported from `@ifhover/leaf-ui` and `@ifhover/leaf-ui/link-button`, with `./link-button/style.css`), rendering an `<a>` or `<button>` based on `href` with `variant` (`'primary' | 'secondary'`), `size` (`'xs' | 'sm' | 'md'`), `underline` (`boolean | 'hover' | 'always' | 'none'`), `external`, `icon`, `disabled`, and `loading`.
- **Rewritten standalone `ButtonGroup` and `ButtonGroupItem`**: Moved and expanded `ButtonGroup` alongside `ButtonGroupItem` under `@ifhover/leaf-ui/button-group` (and `./button-group/style.css`); default attached segments (`attached={true}`) share a `1px` border and inner dividers with per-item `selected` and group single/multi selection (`value`, `defaultValue`, `onValueChange`, `multiple`), while also supporting unattached spacing (`attached={false}`) and `solid` / `danger` / `ghost` join layouts.
- **`Button` `ghost` variant, `xs` / `icon-xs` sizes, and danger hover token**: Added light-tinted `variant="ghost"` to `Button`; added `size="xs"` and icon-only `size="icon-xs"` (`24px` tall) across `Button`, `ButtonGroup` / `ButtonGroupItem`, and `LinkButton`; added `--leaf-color-danger-hover` / `LeafThemeTokens.dangerHoverColor`.
- **`Collapse` separated cards and header enhancements**: Added `variant="separated"` card layout, leading `CollapseItem.icon`, `CollapseItem.description`, and `indicator` (`'chevron' | 'plus'`).
- **`Tabs` item counts and bundled variable font slices**: Added `TabItem.count` badges and horizontal bar padding to line `Tabs`; added self-contained Noto Sans SC variable font slices via `@ifhover/leaf-ui/fonts.css` (and automatic inclusion in full bundle styles).

### Improvements and fixes

- **Unified corner-radius scale and `Button` geometry**: Standardized defaults across the radius ramp (`4 / 8 / 10 / 12 / 14 / 16 / 20 / 24px`, introducing `--leaf-radius-popup` and `--leaf-radius-xl`), aligned button CSS horizontal padding (`9 / 9 / 11px`, `7px` on icon sides), icon gaps (`4 / 4 / 6px`), and icon sizes (`14 / 18 / 20px`).
- **`Tabs` icon alignment and 2px indicator precision**: Aligned leading tab icons and fixed subpixel thinning at fractional device pixel ratios (such as 125% DPR) so active line-tab indicators render at a crisp `2px`.
- **Documentation site homepage and reading layout**: Upgraded the homepage hero backdrop and doc reading view with a floating borderless gray sidebar and top-bar global search.

### Breaking changes and migration

- **Default control height and density step updates**: Raised base `--leaf-control-height` from `32px` to `36px` and narrowed small/large steps from `±6px` to `±4px` (`32 / 36 / 40px` for comfortable `sm / md / lg` with `32px` option rows; `28 / 32 / 36px` for compact density with `28px` option rows). Restore previous `32px` sizing via `ConfigProvider theme={{ controlHeight: 32 }}` or `tokens={{ controlHeightSm: 26, controlHeightLg: 38 }}`.
- **Default corner-radius upgrades**: Kept `--leaf-radius: 10px` and the `borderRadius: 0` zeroing rule while updating default tiers: `--leaf-radius-sm` / `--leaf-choice-radius` (`5px → 4px`), `Tag` `sm / md / lg` (`4 / 5 / 6px → 4 / 6 / 8px`), select/menu `--leaf-radius-popup` (`14px` container with `10px` options; inline `Menu` items changed to `10px`), content surfaces `--leaf-radius-md` (`14px → 16px`), popovers `--leaf-radius-lg` (`14px → 20px`), and dialogs/drawers `--leaf-radius-xl` (`14px / 16px → 24px`).
- **Button family size scale (`lg` / `icon-lg` removed)**: Narrowed public sizes for `Button`, `ButtonGroup` / `ButtonGroupItem`, and `LinkButton` to `'xs' | 'sm' | 'md'` (where `md` at `36px` is the largest default size) and derived `--leaf-component-<name>-height-xs` from `theme.components.<Name>.controlHeight`; internal composite `ButtonControl` and other regular inputs (`FloatButton`, `Pagination`, `Input`, etc.) keep their existing size ranges.
- **`Button`, `Typography.Link`, and `ButtonGroup` API changes**: Removed public `Button` `variant="text"` / `variant="link"` and `Link` / `LinkProps` from `Typography` in favor of `<LinkButton>`; updated `Button` `variant="danger"` to a solid danger fill (`--leaf-color-danger` with `--leaf-color-on-danger` and `--leaf-shadow-control`); moved `ButtonGroup` from `./button` to `@ifhover/leaf-ui/button-group` with separate `components.buttonGroup` / `components.buttonGroupItem` defaults in `ConfigProvider`.
- **`Collapse` default presentation**: Changed `variant="default"` to borderless dividers, removed the `26px` body indent, and made `bordered` default dynamically (`false` for `default`, `true` for `separated`); pass `variant="separated"` or explicit `bordered` to retain card borders and shadows.

## 0.24.0 - 2026-12-04

### Features

- **`Table` row groups and header presentation props**: Added `rowGroup` (`TableRowGroup` / `TableRowGroupInfo`) to render sticky full-width group header rows across contiguous matching records; added `headerSplit` (toggling short vertical header dividers in non-bordered tables) and `headerFontWeight` (overriding column header weight; `md` defaults to `600` and `sm` defaults to `400`); added `--leaf-component-table-header-background` / `ConfigProvider` `components.Table.headerBackground` support and a development warning when total pinned column width exceeds the viewport.
- **`Tabs`, `Menu`, and `Layout` extensions**: Added `divided` (controlling the line tab bar bottom divider, default `true`) and leading `prefix` slot to `Tabs` (and `CardTabsProps`); added `embedded` mode to `Menu`; added `header` and `footer` slots to `Layout.Sider`.
- **Standalone `Badge` and choice card columns**: Made `BadgeProps.children` optional so omitting it renders an inline standalone pill or dot in document flow; added `columns` (count or responsive breakpoint map) to `RadioGroup` and `CheckboxGroup` when `variant="card"`.
- **`Select` prefix ranking and query highlighting**: Default local search (`filterOption === true`) preserves global substring matching while ranking prefix (`startsWith`) matches ahead of non-prefix matches within each group, highlights matched substrings in string, number, and simple JSX labels with primary color, and passes `{ query, highlight }` as the second argument to `optionRender`.
- **Additional component theme tokens**: Added `mutedColor`, `indicatorColor`, `indicatorBackground`, and `indicatorShadow` to `LeafComponentTokens`.

### Improvements and fixes

- **`DatePicker` icon placement and calendar cell geometry**: Moved the calendar/clock icon to a static leading indicator while keeping the clear button anchored at the trailing edge; unified calendar day cells to `1:1` squares (`aspect-ratio: 1`) with narrower centered cells for month, quarter, and year pickers.
- **Floating option gaps and `Menu` submenu sizing**: Standardized a `2px` gap between candidate options in `Select` (including virtual lists), `Dropdown`, `AutoComplete`, `Mentions`, and non-line `TreeSelect` popups; raised the minimum row height for nested inline and collapsed floating `Menu` submenus to `var(--leaf-control-height)` (`32px` default) and changed `neutral` unselected text mixing from surface to `transparent` for custom/transparent menu backgrounds.
- **`Table` scroll bounds, utility padding, and state content**: Restricted `Scrollbar` to horizontal-only scrolling (`orientation="horizontal"`) and tightened bottom pinned shadow offsets when `maxHeight` is omitted to avoid vertical micro-scrolls; decoupled selection and leading expand column start padding via `--leaf-table-utility-padding-start` (defaulting to `--leaf-table-edge-start`); rendered arbitrary valid `ReactElement` values passed to `Table.Empty` / `Table.Error` directly without wrapping them inside `Result`.
- **Floating geometry isolation and outline button hover**: Filtered container-private variables and reset popup surface geometry in `FloatingPanel` (`Tooltip`, `Popover`, and `Tour`); fixed the outline `Button` hover background variable so it stays on the content surface.

### Breaking changes and migration

- **Removed `Modal` / `Drawer` / `Confirm` section dividers and default tinted footers**: Removed `ModalProps.divided`, `DrawerProps.divided`, built-in `Confirm` footer rules, and `.leaf-modal--divided` / `.leaf-drawer--divided` in favor of spacing-based section separation (top `line` tab dividers in `tabs` mode remain); changed default `Modal` and `Confirm` footer backgrounds to `transparent` (configure `ConfigProvider` `components.Modal.footerBackground` / `components.Confirm.footerBackground` explicitly if a tinted footer is needed), and added spacing above transparent footers plus close-button clearance on titleless closable bodies.
- **Removed `Card` layered variant**: Removed `CardProps.variant` (`'default' | 'layered'`) and `.leaf-card--layered`, retaining the single default presentation.
- **`ScopedPortal` variable isolation**: `ScopedPortal` (`Modal` / `Drawer`) no longer collects local `--leaf-component-*` or container-private variables (such as `--leaf-card-*` or `--leaf-tabs-*`) from non-`ConfigProvider` ancestors, inheriting only global tokens and the nearest `ConfigProvider` scope; move any ancestor CSS overrides onto `ConfigProvider` or the dialog itself.
- **Default appearance and behavior updates**: `Table` `size="sm"` column headers now default to `400` weight (`md` stays `600`; pass `headerFontWeight={600}` to preserve the previous weight); `Badge` renders inline when `children` is omitted (passing `false` still hides it); floating option lists now include a `2px` gap by default (override the popup gap CSS variable for compact spacing).

## 0.23.1 - 2026-12-01

### Improvements and fixes

- **`Table` pinned-column scroll shadows**: Added subtle inner-edge inset shadows to left and right `fixed` columns when horizontally scrolled away from their matching edge (hidden at matching scroll edges or when sticky pinning falls back on overflow), fading smoothly via `opacity` without layout shift and wrapping `ellipsis` cell content so cell overflow clipping does not crop the shadow.

### Migration

- **`Table` pinned-column default shadow**: Pinned columns now render a soft inner-edge shadow while horizontally offset from their edge (`6%` black in light mode and `55%` in dark mode, mirrored in RTL); review custom styles that rely on custom edge shadows or cell overflow clipping adjacent to pinned boundaries.

## 0.23.0 - 2026-11-26

### Features

- **Embedded `tabs` for `Modal` and `Drawer`**: Added `tabs` (`ModalTabsProps` / `DrawerTabsProps`) to embed `line` tabs at the top of dialogs and drawers (positioned beneath the title when present, or replacing the title bar otherwise while moving `extra` into the tab bar on titleless `Drawer`), preserving visited tab panel state by default alongside bilingual examples and API docs.

### Improvements and fixes

- **`Collapse` sizing and `Table` resize divider refinement**: Increased `Collapse` header row height via row-padding tokens and reduced container base radius; `Table` column resizing now reuses the existing column header right divider without rendering a secondary static line, highlighting with the primary accent only on hover, focus-visible, or active drag.
- **CSS Cascade sub-layers**: Split styles into `@layer leaf-ui.tokens, leaf-ui.primitives, leaf-ui.floating` sub-layers to resolve specificity/override collisions between primitives and floating layers while preserving unlayered user overrides.
- **Bundle size and dependency slimming**: Replaced direct `intl-messageformat` and `@ctrl/tinycolor` dependencies with lightweight built-in ICU formatting and color utilities, switched `@dnd-kit/*` and `@tanstack/react-virtual` to on-demand lazy loading for sortable/virtualized modes, omitted redundant CJS stylesheet duplicates, and enabled CSS minification in release output.
- **Runtime performance optimizations**: Updated `Scrollbar` to mutate thumb/track DOM refs directly without React re-renders during scroll and skip observers when `scrollbar="hidden"`; coalesced ancestor `MutationObserver` updates in microtasks with shallow style comparison in `FloatingPanel` and `ScopedPortal`; memoized `Tree` key sets and single-pass sibling metadata; isolated `Table` rows with `React.memo`, rAF-throttled column resizing, and split scroll/resize listeners; and introduced bounded `Intl` caches, singleton `matchMedia` motion subscriptions, reduced style reads in `useListMotion`, theme/palette derivation caches, and O(1) `Tabs` overflow measurement.

## 0.22.0 - 2026-11-25

### Improvements and fixes

- **`Table` hover and selection visuals**: Softened normal row hover fill from `4%` to `2% --leaf-table-text`; selected rows now share the same neutral hover surface and remain visually unchanged when hovered.
- **Native `Table` tree data and documentation refresh**: Added nested `children` tree rows (`indentSize` and `childrenColumnName`), controlled/uncontrolled single and multi-column sorting, current-page select-all preserving off-page selections, column pinning and resizing, virtual scrolling, and server-side sorting/pagination inside the native `Table`, along with streamlined bilingual docs and examples.

### Breaking changes and migration

- **Native `Table` rewrite, removing `@tanstack/react-table` and `DataTable`**:
  - Renamed the table component to `Table` and exported it directly from the root `@ifhover/leaf-ui` entry (retaining the standard `@ifhover/leaf-ui/table` subpath while removing `@ifhover/leaf-ui/table/tanstack`, the optional `@tanstack/react-table` dependency, `DataTable`, `useDataTable`, and `useDataTableSelection`).
  - Replaced TanStack adapter APIs with declarative `columns` (`TableColumn<TData>`: `title`, `dataIndex`, `key`, `render`, `align`, `width`, `minWidth`, `maxWidth`, `flex`, `fixed`, `ellipsis`, `sorter`, `sortDirections`, `resizable`, `onCell`, `onHeaderCell`) and declarative props (`rowSelection`, `expandable`, `sort` / `defaultSort` / `onSortChange` / `multiSort` / `manualSorting` / `manualPagination` / `onRow`, `resizable`, `virtual`, `pagination`). Multi-level grouped headers and client-side row grouping were removed.
  - Renamed the `ConfigProvider` component-defaults key from `components.DataTable` to `components.Table` (`TablePresentationProps`), merged `dataTable` locale keys into `table`, and removed the internal `--leaf-table-selected-hover-background` variable.
- **`Pagination` default appearance update**: Changed default `variant` from `'ghost'` to `'outline'` (pass `variant="ghost"` for borderless controls) and updated Previous/Next controls to square icon-only buttons with preserved `aria-label` names (also applied to `Table` unknown-total pagination).

## 0.21.0 - 2026-11-25

### Improvements and fixes

- **Button appearance, interaction, and horizontal padding**: Aligned `Button` feedback with Ant Design by adding a subtle bottom shadow (`--leaf-shadow-control`) to `outline` and `solid` buttons; `outline` shifts border and text to `--leaf-color-primary-hover` on hover and darkens to `--leaf-color-primary-link-active` on press, `solid` adds primary hover shading, `danger` deepens its soft-red hover/press levels (50% / 100%), and the `1px` active downward translate was removed. Increased `sm / md / lg` horizontal padding to `11 / 15 / 19px` (`7 / 11 / 15px` on icon sides).
- **Field family hover, focus ring, and popup selection alignment**: Switched default hover borders across field controls (`Input`, `Select`, `InputNumber`, `Textarea`, `DatePicker`, `Cascader`, `TreeSelect`, `AutoComplete`, `ColorPicker`, and `InputOTP`) to `--leaf-color-primary-hover`, refined focus/open rings to `2px` at `10%` mix, and removed the neutral hover fill on `ColorPicker`. Unified `Select`, `Cascader`, `TreeSelect`, and `TimePicker` selected options around `--leaf-color-primary-soft` without trailing check icons (`TimePicker` centers its labels) while keeping unselected hover neutral with inherited black text.
- **Prevented hover states from overriding selected states**: Protected selected items from hover/press overrides across `Select`, `Cascader`, `TreeSelect`, `TimePicker`, `DateRangePicker` side presets, `Calendar` (segmented buttons, months, and days), `DatePicker`, `Tabs`, `Carousel` dots, and `InputOTP`.
- **Restored header bottom dividers on `Modal` and `Drawer`**: `divided` now renders subtle `1px` borders below the header and above the footer with vertically centered close-button alignment (`Modal size="mini"` and `Confirm` preserve their compact headerless-divider layout; `Drawer` keeps `divided={false}` by default along with floating insets, rounded corners, swipe-to-close, and resizing).
- **`DataTable` visual rollback and utility-column alignment**: Restored `0.17.3` table visuals (tinted neutral header with `600` weight text, `1px × 1.6em` column header splits, `70%` softened borders, full cell grid under `bordered`, `4% / 2%` hover and stripes, `6% / 10%` primary selection tint, and primary sort/resize indicators) while aligning selection and leading expand columns to the content reading edge with tighter widths (`30 / 34px` for `sm / md` selection columns).

### Breaking changes and migration

- **Removed `DataTable` card layout, header orchestration props, and `size="lg"`**: Removed `variant`, `title`, `description`, `extra`, `tabs`, and `topContent` from `DataTable` to decouple it from `Card` and `Tabs`; compose external `Card`, `CardTitle`, `Tabs`, and `Flex` containers instead. Narrowed `Table` / `DataTable` `size` to `'sm' | 'md'` (removing `'lg'` and promoting `16px 16px` / `55px` rows as the default `'md'`, with unknown runtime sizes falling back to `'md'`).
- **Reverted `Card` to `0.17.3` presentation and variants**: Removed `CardProps.divided`, `.leaf-card--divided`, and the default tinted/divided footer (footers are transparent block containers again—wrap multiple footer actions with `Flex`), and restored `variant?: 'default' | 'layered'`, `selected?: boolean`, and `0.17.3` heading/description/softened-frame geometry while retaining `padding`, header-only tabs, and `Skeleton` loading.

## 0.20.0 - 2026-11-24

### Features

- **DataTable `topContent` slot**: Added `topContent` on `DataTable` to render full-width filter toolbars or summary notices directly above the table (below the heading and tabs), automatically inheriting `Card` body padding in `variant="card"`.

### Improvements

- **Result and Empty icon stage & typography**: Updated the borderless icon tray from `32px` (`16px` icon) to `40px` (`20px` icon), adjusted `Result` titles to `--leaf-font-size-lg` and descriptions to `--leaf-font-size-sm`, and unified action top spacing to `--leaf-spacing-md`.

## 0.19.0 - 2026-11-24

### Features

- **DataTable card presentation, header region, and tabs**: Added `variant="card"` on `DataTable` (wrapping a full-width table inside a `Card` with outer column edges aligned to `Card` padding and pagination rendered inside the card body without `Card` footer chrome), along with `title`, `description`, `extra`, and `tabs` matching `Card`.
- **Dedicated control frame border token**: Added `frameBorderColor` on `LeafThemeTokens` (emitting `--leaf-frame-border-color`) to configure outer frames for `solid`/`danger` `Button` and `Switch` independently.

### Improvements and fixes

- **Focus ring, pagination, table, and line tabs polish**: Restored primary focus borders with a `12%` translucent primary ring across field-family inputs and selects; changed the active `Pagination` page to a static, unclickable `solid` button; updated the `Table` header bottom rule to `1px`; and restored primary interactive feedback, the `1px` full-width header divider, and the sliding indicator for default `line` `Tabs` (`card` and `segmented` remain neutral).
- **Fixed selected preset hover feedback in `DateRangePicker`**: Switched pressed side presets (`aria-pressed="true"`) from direct background/color overrides to `Button` state CSS variables so hovering or pressing a selected preset continues to update its background.

### Breaking changes and migration

- **Removed `Card` layered variant**: Removed `variant` (`'default' | 'layered'`), `.leaf-card--layered`, and layered card styles on `Card`, retaining a single default presentation; compose `Card` directly with `description` and `footer`.
- **Separated `borderColor` from `--leaf-frame-border-color`**: `LeafThemeTokens.borderColor` no longer emits `--leaf-frame-border-color` and now overrides only the standard neutral `--leaf-color-border` (preventing neutral border tweaks from adding borders to `solid`/`text`/`danger` `Button`, `Switch`, and semantic `Alert` states). Use the new `LeafThemeTokens.frameBorderColor` when adding outer frames to solid/danger buttons or switches (`text` buttons and semantic `Alert` states retain their own borders).

## 0.18.0 - 2026-11-23

### Features

- **Loading indicator variants**: Added 12 built-in `variant` animations (`spinner`, `ring`, `dual`, `orbit`, `chase`, `dots`, `wave`, `bars`, `pulse`, `grid`, `blocks`, and `flip`), configurable as a default via `ConfigProvider` `components.Loading.variant`.
- **Skeleton element primitives**: Exported `Skeleton.Avatar`, `Skeleton.Button`, `Skeleton.Input`, and `Skeleton.Image` (along with standalone exports `SkeletonAvatar`, `SkeletonButton`, `SkeletonInput`, and `SkeletonImage`).
- **InputNumber split controls**: Added `variant="split"` to place decrement and increment stepper buttons on opposite ends of the numeric input.
- **Checkbox option descriptions**: Added `description` support on `CheckboxOption` with top-aligned controls matching card and list presentations.
- **Confirm queue, icons, and failure flow**: Sequential queuing for overlapping `useConfirm().confirm()` calls, custom `icon` (or `icon={null}` to hide), single-button alerts via `showCancel={false}`, and automatic handoff to a single-button `danger` dialog when an async `onConfirm` throws.
- **DataTable striped rows, ellipsis, and container padding**: Added `striped` styling and `meta.ellipsis` truncation to `DataTable`, plus unified/sectioned `padding` (`number | string | 'none' | { header?, body?, footer? }`) on `Card`, `Modal`, and `Drawer` and `divided` on `Card`.
- **Neutral monochrome accent**: Added `primaryColor="neutral"` to `ConfigProvider`, adapting `--leaf-color-primary` and `--leaf-color-on-primary` across light and dark modes.

### Improvements and fixes

- **Floating arrow tracking and placement**: Fixed `Tooltip` and `Popover` arrow alignment across all 12 placements (`top`, `bottom`, `left`, `right`, and `-start`/`-end` variants) so arrows track the trigger edge without clipping, and tightened button-group spacing in documentation examples.
- **Interactive polish**: Updated `Cascader` (`popupWidth="auto"` default, column scrollbars, and search list keyboard navigation), collapsed `Menu` item tooltips, `Drawer` inset margin with default bottom `showSwipeHandle`, and `DataTable` linear sort direction arrows.
- **Quality & CSS size reduction**: Expanded interaction, accessibility, and density test coverage while tightening CSS output by reusing shared transition tokens and deduplicating compiled rules.

### Breaking changes and migration

- **Neutral default surface palette and retirement of 64 unconsumed color tokens**:
  - Shifted default component chrome to quiet neutral grayscale surfaces (`Tabs`, `Menu` default `variant` changed from `'primary'` to `'neutral'`, `Table` / `DataTable` header `surface` background with `text-muted` 500 weight, `Pagination`, `Transfer`, `Steps`, `Anchor`, `Breadcrumb`, `Splitter`, `Carousel`, `Collapse`, `Descriptions`, `Empty`, `Upload` dropzone, `InputOTP`, and default neutral `field` focus rings); use `variant="primary"` or scoped `ConfigProvider` tokens where primary accent is desired.
  - Updated the neutral scale lightness steps and stopped emitting 64 unconsumed palette/derived CSS variables (`--leaf-color-neutral-100`..`-900`, `--leaf-color-*-light-N/-dark-N`, `primary-indicator`, `primary-focus`, `primary-fill-border`, `primary-ink*`, `danger-hover`, `*-soft-active`, etc.) as well as `primarySoftActiveColor` and `dangerHoverColor` on `LeafThemeTokens` (`generateColorScale`, `neutralColorScale`, and `generateColorShades` JS helpers remain exported). Field shells now darken to `--leaf-color-border-hover` on hover and highlight with `--leaf-color-text-muted` plus a shared 3px focus ring.
- **Default control height updated to `32px`**: Changed `comfortable` default control height from `34px` to `32px` (`compact` from `30px` to `28px`); configure `ConfigProvider theme={{ controlHeight: 34 }}` to keep the previous baseline.
- **Button convergence and SplitButton removal**:
  - Added `'danger'` to `ButtonVariant` as the single soft-red appearance (removing danger outline/text/link combinations); `ButtonProps.danger` is now `@deprecated` and maps to `variant="danger"`. Default `outline` buttons use a crisp shadow-free border.
  - Extended `ButtonSize` with `'icon' | 'icon-sm' | 'icon-lg'` and removed `startIcon` / `endIcon` from `ButtonProps` and `FloatButtonProps` (pass icons directly in `children`; padding automatically tightens on the icon edge) along with legacy inner `.leaf-button__content` / `__icon` / `__label` wrappers.
  - Removed `SplitButton`, `SplitButtonProps`, and `.leaf-split-button`; compose `<ButtonGroup><Button>...</Button><Dropdown ...><Button size="icon"><ChevronDown /></Button></Dropdown></ButtonGroup>` instead. `ButtonGroup` now accepts `variant` and propagates size/variant/disabled via context.
- **Modal / Confirm / Drawer / Tabs / Card cleanup**:
  - Removed the header divider in `Modal` and `Drawer` (`divided` applies only above the footer) and removed embedded dialog `tabs` (`ModalTabsProps` / `DrawerTabsProps`); compose `Tabs` directly inside dialog bodies. Close buttons now align cleanly with the first heading line in the top-end corner.
  - Added `size?: 'md' | 'mini'` and `danger?: boolean` on `Modal`, and removed `.leaf-confirm-error`; removed `'info'` from `ConfirmOptions.type` (defaults to `'default'` neutral info icon) and aligned `Confirm` to `340px` `mini` layout. Removed `CardProps.selected` / `.leaf-card--selected` and aligned `Card` headers, footers, and shadows with `Modal`.
  - Removed `tone` (`'solid'`) and `shape` (`'pill'`) from `TabsProps` (retaining `type?: 'line' | 'card' | 'segmented'`); override `indicatorBackground` / `radius` tokens when needed.
- **Pagination / Result / Empty / Alert / Radio / Checkbox / Table defaults**:
  - Changed default `Pagination` `variant` from `'outline'` to `'ghost'`, added text labels to previous/next controls, and streamlined `showSizeChanger` / `showQuickJumper`.
  - Removed `size` from `ResultProps` and `EmptyProps` and removed `'info'` from `ResultProps.status`, unifying around a compact borderless icon stage.
  - Replaced `'info'` with `'default'` on `AlertProps.type`, unified `14px` headings and `10px 12px` padding with softened semantic tints.
  - Updated `Radio` and `Checkbox` `variant="card"` / `"list"` to `--leaf-radius` (`10px`) with `10px 12px` padding, `primary-soft` selected cards, and top-line aligned controls.
  - Changed `DataTable` / `Table` default `size` from `'lg'` to `'md'` (pass `size="lg"` for the prior relaxed spacing), removed `DataTableProps.renderRowHeader`, converged `bordered` to outer frame borders only, unified empty/error rendering on `Result`, and kept selected rows static on hover.

## 0.17.3 - 2026-11-18

### Fixes

- Fixed `Tooltip` and `Popover` (`trigger="hover"`) staying open after clicking a focusable trigger and moving the pointer away, as well as failing to auto-close on subsequent hover/leave after an `Escape` dismiss; pointer-triggered focus no longer opens or locks the floating panel open, while keyboard focus remains supported.
- Fixed floating arrows (`Tooltip` and `Popover`) clipping on `left` and `right` placements due to unswapped pseudo-element dimensions (`5px × 16px`), and aligned arrow offsets with physical `data-side` coordinates so RTL layouts keep arrows on the correct side.

## 0.17.2 - 2026-11-18

### Fixes

- Fixed multi-overlay stacking conflicts across `Modal`, `Confirm`, `Drawer`, `ImageViewer`, and `Tour` by allocating ascending layer offsets relative to `--leaf-z-index-modal` based on active presentation order, retaining each layer through exit transitions and resetting once all overlays close.
- Synchronized `--leaf-z-index-popup` on stacked overlay surfaces so inner popups (`Select`, `Dropdown`, etc.) remain above their host overlay and below any higher overlay.
- Avoided pre-mounting empty `.leaf-portal-scope` placeholders in `document.body` for unvisited, non-`forceRender` closed `Modal` and `Drawer` instances.

## 0.17.1 - 2026-11-17

### Fixes

- Fixed `DataTable` automatic browser style entries loading base `table.css` after `tabletanstack.css`, which caused `.leaf-table__cell` to override `.leaf-data-table__utility` (`padding-inline: 8px`) and `.leaf-data-table__record-cell` (`padding-block: 6px`) and push selection checkboxes toward the right border; reordered component CSS imports after dependency imports in automatic browser entries and raised selector specificity so layout stays independent of chunk order.
- Fixed `Tabs` moving indicator failing to re-measure geometry when an ancestor (including a ShadowRoot host) clears `inert` or `hidden`.
- Changed `Modal` and `Drawer` embedded-tabs `contentRef` props to `Ref<HTMLDivElement>` for React 18 type compatibility.

## 0.17.0 - 2026-11-17

### Features

- Added `tabs` support (`ModalTabsProps` / `DrawerTabsProps`) to `Modal` and `Drawer` using fixed top `line` tabs: the tab bar stays pinned above the scrolling body while tab panels scroll inside it; omitting item `children` turns the tab bar into a body switcher, and untitled dialogs move the close button (and `Drawer` `extra`) to the trailing edge of the tab bar.

### Improvements and fixes

- Retained the tab bar bottom divider in `Modal` and `Drawer` even when `divided={false}` (and confirmed `Card` retains it with `bordered={false}`), suppressed the heading bottom border when tabs sit beneath a title to avoid double lines, and snapped `Modal` height immediately on tab switches.
- Fixed an empty-items state loop in `Tabs`, kept `Tabs` isolated from `ModalBase` (used by `Confirm` and `FileList`), and updated bilingual `Modal` / `Drawer` docs and examples.
- Adjusted `DataTable` selection column width to `34px` (plus cell border width when `bordered`) so selection checkboxes fit cleanly in bordered and pinned column layouts.

## 0.16.7 - 2026-11-17

### Improvements and fixes

- Fixed `Card` clearing top padding on `.leaf-card__body` when a heading precedes header-only `tabs` or a `cover`, keeping body padding consistent on all sides.
- Stabilized `tabs.items` references passed from `Card`, associated non-string `title` headings with `tablist` via `aria-labelledby` (forwarding `aria-labelledby` onto `role="tablist"` in `Tabs`), and avoided stacking a second reveal translation/opacity transition over `Skeleton`.
- Cleared top corners when `cover` precedes `tabs`, preserved top spacing on `footer` directly below a `cover`, and constrained non-last body bottom padding to `min(16px, var(--leaf-card-padding))`.

## 0.16.6 - 2026-11-17

### Fixes

- Fixed `Card` rendering an empty tab panel with extra padding and dangling `aria-controls` when `tabs` items omit `children` to act solely as a state switcher for Card content.
- Preserved top padding on `Card` body and footer immediately following header-only tabs, and kept the body loading skeleton when `loading` is enabled without `Card` `children` or tab panels.
- Updated the bilingual `Card` documentation to note omitting item `children` when using tabs as a state switcher.

## 0.16.5 - 2026-11-14

### Improvements and fixes

- Wrapped all component styles, design variables and keyframes inside CSS `@layer leaf-ui` so application utilities and custom stylesheets can override component defaults cleanly.
- Lowered default field-width specificity to `(0,0,0)` via `:where(...)` backed by `--leaf-field-width`, and updated floating panel compound selectors to `:where(.leaf-floating)`, resolving width override conflicts with Tailwind utilities and cross-file stylesheet load order.
- Fixed horizontal scrollbar overflow in `DateRangePicker` when side presets are displayed without `showTime`.
- Updated the bilingual Tailwind CSS and Quick Start guides with cascade layer ordering and unlayered global reset CSS guidance.

### Migration notes

- All Leaf UI styles now live inside `@layer leaf-ui`. With Tailwind CSS 4, declare `@layer theme, base, leaf-ui, components, utilities;` at the top of your entry stylesheet (or `@layer base, leaf-ui, components, utilities;` above `@tailwind base;` in Tailwind CSS 3) so lazily loaded component styles stay below utility classes.
- Unlayered global reset CSS takes precedence over `@layer leaf-ui`; move project-wide resets into `@layer base` (or a layer ordered before `leaf-ui`) and import your application entry CSS first.
- Field default widths now use `(0,0,0)` specificity and read `--leaf-field-width`; override widths with utility classes such as `w-full` or `w-80`, inline styles, or the `--leaf-field-width` custom property.

## 0.16.4 - 2026-11-14

### Backfilled improvements

- Restored the high priority style, color-role, radius, surface hierarchy and interaction updates that were committed on `0.15.1` but missed from the previous release, covering forms, selectors, overlays, Tabs, Transfer, Upload, Slider, Progress, Modal and Drawer, with matching bilingual API, theme and design-resource documentation.
- Unified clean white content surfaces, border and divider hierarchy, and restrained motion feedback. Tabs now support `tone` / `shape`; Transfer uses a two-column single-surface panel; theme tokens and color audit baselines are synchronized.
- Documentation deployment now builds only the current `@ifhover/leaf-ui` `latest` release, producing the root site and its `/v/X.Y.Z/` snapshot without fetching or deploying older documentation.

### Migration notes

- The base radius changes from `8px` to `10px`, with `8 / 10 / 12px` control-size steps. Check custom styles that depend on the previous radius, borders, shadows or gray surfaces; explicit component overrides retain precedence.
- Tabs add `tone?: 'soft' | 'solid'` and `shape?: 'default' | 'pill'`; `card` and `segmented` variants use a themed soft selection surface by default. Transfer, Slider, Progress, Upload, Modal, Drawer and selection components also update their default surfaces or motion feedback; use explicit tokens and props when preserving a previous layout.
- The documentation site no longer publishes older version paths. For older APIs, use the package version and type declarations installed by the project.

## 0.16.3 - 2026-11-14

### Improvements and fixes

- Refined DataTable sorting carets, row hover and selection feedback with surface-local neutral and theme blends, and aligned horizontal padding across sizes.
- DataTable's embedded pagination uses `md` for `lg` and `md` tables and `sm` for `sm` tables; added bilingual size examples.
- Fixed Pagination previous and next controls so their icon-only square layout is preserved at small size, with consistent button width and padding across sizes.

### Migration notes

- DataTable `sm` / `md` horizontal padding changes from `8px` to `12px` / `14px`. Row hover, selection and selected-hover backgrounds now blend 4% / 6% / 10% of the table text or theme color into the current surface. Check custom styles that depend on the previous spacing or muted header fill; explicit component state overrides retain precedence.
- Embedded DataTable pagination no longer always follows the table size: `lg` and `md` default to `md`, while `sm` defaults to `sm`. Pass `pagination.size` to override it explicitly.

## 0.16.2 - 2026-11-04

### Improvements

- Alert now uses a borderless status-tinted background with a medium-weight (500) title in the corresponding status color. Title-only alerts use tighter spacing and the same radius as inputs; alerts with descriptions use a larger title, more padding and a wider title-to-description gap.
- Slightly darken the default success and warning colors, with matching light/dark palettes, theme examples and design resources.

### Migration notes

- Alert defaults to 8px 12px padding for title-only content and 16px padding with a description, with an 8px title-to-description gap. Its default border width is now 0. Explicit component background, color, border, radius and padding overrides retain precedence; check layouts that rely on the previous spacing or title wrapping.
- The default success base changes from `#52c41a` to `#4bb418`, and warning from `#faad14` to `#e69f12`. Semantic components and derived soft backgrounds update together. Set `theme.tokens.successColor` / `warningColor` explicitly to retain the previous colors. White text on these fills remains below the 4.5:1 normal-text contrast target; adjust `onSuccessColor` / `onWarningColor` when needed. Alert titles use the base status color, so verify their actual contrast in custom themes.

## 0.16.1 - 2026-11-03

### Improvements and fixes

- Line Tabs follow Ant Design sizing and selection feedback, with a continuous divider, an underline spanning the tab width and motion without overshoot. Embedded Card tabs share the sizing rules of standalone tabs.
- Small segmented Tabs use less vertical padding, including the format switcher in ColorPicker. Size examples now show component defaults directly.
- Select and Transfer reuse option lookups, selection sets and search results to reduce repeated work in large lists. Collapsed selection tags cache their widths and refresh them when content, fonts or regional configuration changes.
- The documentation site loads its homepage on demand and mounts the workspace preview on first use, reducing the initial content loaded by ordinary component pages.

### Migration

- Default small / medium / large line Tabs heights change to 38 / 46 / 56px. Small and medium tabs share the base font size. Labels have zero horizontal padding, the default item gap is 32px, and the selection underline is a rectangular 2px line. Card no longer adjusts Tabs heights or imposes a heading-based minimum. Check custom styles that depend on the previous height, padding or indicator shape; explicit component height, font size and gap overrides retain precedence.
- Default vertical padding for small segmented Tabs changes from 3px to 2px; horizontal padding remains 3px. Explicit component padding overrides retain precedence.

## 0.16.0 - 2026-11-03

### Added and improved

- ColorPicker accepts a custom trigger button through `children` in both solid and gradient modes, preserving button events, refs, keyboard operation, form submission, clearing and reset. Added bilingual usage examples.
- Button icon examples now cover small, medium and large sizes, with size labels placed closer to their buttons.

### Fixed

- Fixed Tooltip's inner scroll viewport clipping text at its rounded corners while retaining the outer radius and padding.
- Fixed popup body text not following field sizes in Select, AutoComplete, Cascader, TreeSelect, Mentions and date/time pickers, including the inner tree overriding TreeSelect popup typography.

### Migration

- Danger outline, text and link buttons now use the `danger` seed for default text. Danger outline text and borders brighten on hover and darken when pressed, sharing state colors with danger links. Solid foregrounds and explicit component/state overrides retain their existing rules; verify text contrast in custom themes.
- Selection and date/time popup body text follows the control size, with small text for `sm`. Calendar date cells and independent internal controls retain their own typography; explicit component font settings and `popupStyle` take precedence. Check text wrapping in layouts that depend on the previous popup font size.

## 0.15.0 - 2026-11-02

### Added and improved

- Added `AvatarUpload` for single-image avatar selection, loading feedback during asynchronous validation and upload, full-image display after success, and a replacement action on hover or keyboard focus.
- Avatar uploads reuse Upload request, validation and form capabilities, with independent `ConfigProvider.components.AvatarUpload` defaults and localized messages.
- Reorganized bilingual upload examples: merged concurrency into drag upload, added a controlled file list, disabled unavailable manual-upload actions based on file status, and clarified temporary avatar preview URLs versus URLs returned by a service.

### Migration

- Upload removes `paste` and `listType="picture-card"`. Remove these properties from instances and global defaults. For a single avatar, use `AvatarUpload` exported from the package root or `@ifhover/leaf-ui/upload`; continue using the standalone `FileList` for multi-file picture-card display.

## 0.14.1 - 2026-11-02

### Improvements and fixes

- Tabs size examples now use appearance rows and size columns. Large tabs gain label padding and item spacing; Tabs embedded in Card restore horizontal label padding and use a shorter default heading.
- Link buttons and unselected line tabs derive hover and pressed text colors from the Ant Design palette, with color transitions of 200ms and 300ms respectively.
- Radio no longer shrinks on press. Selected control and card borders use the theme color, and the selection dot follows Ant Design's 300ms transition.
- Clarified Modal `confirmText` and `cancelText` content types, locale fallbacks, custom footer behavior and footer hiding. Updated bilingual documentation and design resources.

### Migration

- Selected line tabs now use the theme color and unselected tabs use body text color. Selected labels retain the theme color during interaction; verify contrast for custom themes.
- Default text feedback and transition timing change for link buttons and line tabs. `primary-hover` now uses Ant Design palette step 5. Durations scale with regional `motionDuration`; explicit component text, theme action colors and state overrides retain precedence.
- The default heading height for Tabs embedded in Card decreases by 4px, and labels regain horizontal padding. Explicit Tabs height settings retain precedence; check custom styles that depend on the previous heading height or zero label padding.
- Selected Radio borders use the theme seed instead of the contrast-adjusted indicator color. Explicit Radio component borders and state overrides retain precedence. Pressing no longer scales the control; the dot transition has no spring overshoot and respects reduced-motion settings.

## 0.14.0 - 2026-11-01

### Added and improved

- Tooltip now uses a rounder floating surface with a wider rounded arrow and adds an `arrow` prop to control it; Popover also gains a floating arrow and rounded card surface.
- Tabs size examples now show line, card and segmented appearances at every size, with reduced internal vertical spacing for small segmented tabs.
- ColorPicker hover feedback covers the full field shell; ordinary link buttons use the theme color, and primary Menu selection uses a lighter 5% theme-color fill. Design resources and bilingual documentation are synchronized.

### Migration

- Tooltip now shows an arrow by default and changes its radius; pass `arrow={false}` to keep the arrow hidden. Popover now shows an arrow by default; check custom floating-panel styles for overlap or positioning assumptions.
- The default text color for ordinary `Button variant="link"` changes from `primary-ink` to the theme `primary` color, with `primary-active` on press. Danger semantics and explicit component or state overrides retain precedence; verify contrast for custom theme colors.
- The selected background for the default `primary` Menu changes from an 8% to a 5% theme-color mix for inline and floating submenus; `neutral` and `raised` appearances are unchanged.

## 0.13.2 - 2026-11-01

### Added and improved

- DataTable adds `bordered` for a complete cell grid, including grouped headers. Header colors, weight 600, typography, spacing, short header separators, sort arrows and rounded top corners follow Ant Design.
- DataTable adds `renderRowHeader` for order information above each record's regular cells, with selection spanning both rows. Optional details continue to use `renderExpandedRow`. Added matching bilingual bordered order examples.
- The default neutral seed returns to achromatic `#707070`, removing the default blue tint from shared text, surfaces and borders. Updated theme documentation, design resources and Figma exports.

### Migration

- DataTable removes `toolbar` and `bleed`. Remove these props from instances and `ConfigProvider.components.DataTable`. Place filters and other controls outside the table; edge-to-edge card embedding is removed. Legacy JavaScript values are ignored.
- DataTable's default `size` changes from `md` to `lg`, and `striped` defaults to `false`. Headers and body cells share the base 14px font and 22px line height at every size. Set `size="md"` for the previous medium spacing and `striped` for alternating backgrounds.
- The default neutral seed changes from `#6c737e` to `#707070`. Set `theme.tokens.neutralColor: '#6c737e'` to retain the previous tint; explicitly tinted themes keep their hue.

## 0.13.1 - 2026-11-01

### Added and improved

- Form `settings` now uses `labelWidth` for the left label column, while controls use the remaining width after the gap. `labelWidth` accepts numbers, percentages, `rem`, `clamp()` and other CSS strings; `settingsControlWidth` remains available for an explicit fixed control column.
- Input moves its horizontal padding into the native input; without affixes, the native input fills the shell. The light-mode off Switch track now uses a lighter neutral background.

### Migration

- The default `settings` column allocation changes: the left label column now reads `labelWidth`, and controls use the remaining width. Set `settingsControlWidth` when a fixed right column is needed; numbers use pixels and strings accept CSS values.
- Check custom `.leaf-input` shell padding for duplicated spacing; InputSearch, InputMask and other Input consumers change with it.
- The light-mode off Switch track now uses the `option-hover` background; dark mode, explicit theme overrides and the on-state colors remain unchanged.

## 0.13.0 - 2026-11-01

### Added and improved

- DataTable adds `bleed`: when placed directly in a Card body or integrated tab panel, the table extends to both edges while its toolbar and pagination restore the same horizontal inset. Vertical spacing is preserved. The card example moves to the Table guide, and basic usage now demonstrates pagination.
- DataTable adopts one simple appearance with taller headers, softer header text and a lighter bottom divider. Stripes, sticky headers, pinned columns and row interactions remain available.
- Tag offers `soft` with a light background and colored text, and `solid` with a colored background and white text. Selected and unselected tags share the same radius, and close controls have a smaller hover background. Bilingual color, appearance and icon examples cover every built-in color and a custom color.
- Default neutrals use a blue-gray seed. Success, warning and danger bases match Ant Design, while info remains `#1677ff`. Updated theme examples, design resources and Figma exports.
- Menu unifies item weights and refines top-level text, submenu indentation and colors. Programmatic and click expansion share transitions, with fixes for initial and lazy expansion, nested submenu motion and primary press feedback.

### Migration

- This `0.x` minor release removes APIs and changes default appearances. DataTable removes `variant`, `columnDividers` and the layered appearance; the former simple appearance is now the only default. Remove these props from instances and `ConfigProvider.components.DataTable`; legacy JavaScript values are ignored. Use `striped={false}` for thin row dividers.
- Badge now requires `children` and no longer renders standalone indicators. Attach count or dot badges to actual content; use Tag for standalone status text.
- Tag removes `dot` and `variant="outline"`. Remove `dot` and choose `soft` or `solid` instead of outline. The default changes from primary to neutral gray with black text. Presets are `success` / `info` / `warning` / `danger`, with custom colors also supported. Legacy `color="primary"` becomes neutral, and `error` maps to `danger`. Soft preset text uses the semantic base color; solid text defaults to white. CheckableTag and TagGroup use neutral soft when unselected and primary solid when selected.
- The default neutral seed changes from `#707070` to `#6c737e`, affecting shared text, surfaces, borders and neutral feedback. Success, danger and warning bases change to `#52c41a`, `#ff4d4f` and `#faad14`. Explicit theme overrides retain precedence. To restore the previous palette, set `theme.tokens` to `neutralColor: '#707070'`, `successColor: '#1e964f'`, `dangerColor: '#dd3f2e'` and `warningColor: '#d38b11'`.
- Menu items now default to weight 500 across all three appearances. Ordinary unselected top-level labels in the default primary appearance use body text, while submenu labels use muted text; explicit component color overrides retain precedence. Inline submenus fill the available width without hierarchy lines. Second-level content aligns with the text of top-level items that have icons, with deeper levels indented further.

## 0.12.0 - 2026-10-31

### Added and improved

- DataTable uses content-based layout for ordinary tables without configured column widths, and deterministic sizing for explicit dimensions, pinning, resizing and virtualization. New `meta.flex` distributes available space by weight within `minSize` / `maxSize` bounds. Manual resizing preserves the rendered width; resetting restores flexible allocation.
- Menu defaults to the primary appearance. Selected and hovered text uses the original theme color, with a softer 8% primary selection background.
- ColorPicker reuses the library's internal Input for color values, sharing its radius, dimensions, focus and validation feedback. Fixed swatch centering and trigger alignment in the documentation site's top-right theme color picker.
- Synchronized bilingual sizing examples, component guides, API descriptions and behavior tests.

### Migration

- DataTable no longer assigns every column a default 150px width or gives all remaining space to the last unpinned column. Explicit `size`, width bounds, sizing state, pinning, resizing and virtualization enable deterministic sizing. Pinned or explicitly sized columns retain their widths; other columns share the remaining space. Set `options.defaultColumn.size: 150` for the previous base width and add `meta.flex` to columns that should fill available space. Flexible columns ignore `size` while respecting `minSize` / `maxSize`; pinned and manually resized columns ignore flex weights. Tables may leave space on the right when all columns have fixed widths or reach their maximum widths.
- Menu's default `variant` changes from `raised` to `primary`. Set `variant="raised"` or `ConfigProvider.components.Menu.variant` to retain the previous appearance. Primary text no longer uses the adjusted `primary-ink` color, and its selection background changes from 10% to 8% primary.
- ColorPicker's value input follows Input dimensions and radius. Its standalone style entry now includes Input styles.

## 0.11.0 - 2026-10-31

### Added and improved

- Form and FormField add `controlAlign` and `settingsControlWidth` to configure control alignment and column width for settings layouts, with per-field overrides.
- Updated bilingual Form settings examples and API descriptions, and simplified the DataTable usage documentation.

### Migration

- `Form layout="settings"` now aligns controls to the left within a right-side column whose default width is `clamp(200px, 40%, 280px)`. Set `controlAlign="right"` for the previous right alignment and use `settingsControlWidth` to adjust column width; FormField can override both options. Labels and descriptions now align with the top of controls; labels without descriptions remain vertically centered with single-line controls.

## 0.10.1 - 2026-10-31

### Added and improved

- Image support now centers on the imperative `useImagePreview().preview(images, options)` service and `ImagePreviewProvider`, backed by a new implementation without a third-party viewer engine. It supports wraparound navigation, keyboard zoom and switching, 1:1 sizing, rotation, two-axis flipping, touch gestures, windowed thumbnails and optional downloads while retaining scoped configuration, focus return and FileList previews.
- Reworked Modal, Drawer and Confirm surfaces, headings, icons, spacing, dividers and close controls. Modal uses a tighter medium radius and dividers by default, Drawer no longer nests a card surface, and Confirm displays an information icon by default.
- DataTable simple mode uses a square content-surface header, the scoped 14px base font and stripes by default. Built-in layout, toolbar, search, column visibility and drag APIs are reduced so applications can compose business controls through TanStack state.
- DatePicker and DateRangePicker popups return to an ordinary content surface. Only date-time ranges show endpoint controls, now with Tabs semantics; other date granularities and time-only ranges omit the unnecessary switcher.
- Refined Card borders, title colors and cover-only layout, softened neutral Alert backgrounds, and made Progress segments share the outer track radius. Synchronized bilingual guides, examples, scoped defaults, type tests and structured API / AI exports.

### Migration

- Rename `Menu variant="default"` to `variant="neutral"`, including `ConfigProvider.components.Menu.variant`. The old name is not retained; the default appearance remains `raised`.
- Modal and Drawer remove `variant` and their card appearances, including `plain` / `card` instance and scoped defaults. Modal now defaults `divided` to `true`, and its footer no longer spaces direct children automatically; compose custom actions with `Space` or another layout component. Modal's default radius, heading, icon and spacing also change, while explicit props still win.
- `Confirm.type` now defaults from `default` to `info`. Set `type="default"` or `icon={null}` for the previous icon-free appearance.
- DatePicker and DateRangePicker, including time and date-time modes, change the default `panelVariant` from `card` to `plain`; pass `panelVariant="card"` for the previous layered appearance. Date-time range endpoint controls change from `aria-pressed` buttons to `tab` / `aria-selected` semantics.
- `DataTable variant="simple"` now shows stripes by default and respects `striped`; set `striped={false}` for thin row dividers. Simple mode continues to ignore `columnDividers`.
- DataTable removes `DataTable.Search`, `ColumnVisibility`, row and column dragging, the `Toolbar` / `Content` / `Footer` / `Pagination` compound parts, and their types, exports and scoped defaults. It also removes `layout` / `children`, `bordered`, `selectAllMode`, `columnReordering`, `onRowReorder` and the hook's `pagination` alias. Use root `toolbar` / `pagination`, `columnDividers`, `localPagination` and application-owned TanStack state instead.
- DataTable now exports one `DataTableProps<T>` type and removes `DataTableInstanceProps<T>` / `DataTableDataProps<T>`. Instance wrappers can use `Extract<DataTableProps<T>, { table: TanStackTable<T> }>`; `localPagination` cannot be passed with an existing `table`.
- Remove `Image`, `ImagePreview`, `ImagePreviewGroup`, their prop types and `ConfigProvider.components.Image` / `ImagePreviewGroup`. Render page images with native `img` and open previews through `useImagePreview().preview()`; `components.ImagePreview` still configures the imperative service.
- Default Card borders are lighter, cover-only cards no longer render empty body spacing, and default Card / CardTitle headings are black in light appearance. Layered cards and explicit color overrides are unchanged. Progress `segments` now join with square inner corners; `steps` are unchanged.

## 0.10.0 - 2026-10-27

### Improved and fixed

- Horizontal Form labels now default to 112px without waiting for client-side measurement. Set `Form.labelWidth` for the form or `FormField.labelWidth` for an individual field.

### Migration

- `Form.labelWidth` no longer accepts `'auto'` or adjusts to the widest label. Remove `labelWidth="auto"` to use the default, or replace it with a numeric pixel width; `ConfigProvider.components.Form.labelWidth` also accepts numbers only.
- Default horizontal label widths and control positions change, and longer labels wrap within the specified width. Vertical, settings and narrow-screen stacked layouts are unchanged.

## 0.9.0 - 2026-10-27

### Added

- DatePicker and DateRangePicker now cover dates, date-times and time-only values, with segmented input, keyboard stepping, time bounds, open-ended ranges and confirmed drafts. Existing date modes remain available.
- Image adds `useImagePreview().preview(images, options)` and an independent ImagePreviewProvider, automatically hosted by ConfigProvider, with the image implementation and styles loaded on demand. The returned close function is idempotent, caller unmounts close their previews, and each provider displays one image collection at a time.
- Card adds `variant="layered"` and `selected`; Menu offers default / raised / primary appearances; Dropdown adds `size="sm | md | lg"`; Scrollbar adds size and persistent tracks.
- Bilingual component guides share an introduction, complete basic usage, independent examples and main-component-first API sections. The new interface design and composition guide documents layout, typography, spacing, density, dimensions and theme-relative color roles without prescribing a fixed palette.
- Leaf UI Skill 1.1.1 queries structured documentation for the exact installed version. Component details include complete basic usage, API and an example index; repeated `--examples` selects multiple complete examples. `--guide design-standards` returns the original guide for that version. The helper needs only Node.js, does not download all versions, and never falls back to latest.

### Improved and fixed

- Shared button, field, option and surface recipes provide neutral feedback and stable interaction geometry. AutoComplete, Cascader, TreeSelect, ColorPicker, Textarea, Mentions and InputNumber use the Select-style primary border when focused or open, without an extra ring. Validation, disabled states and explicit overrides retain precedence.
- Rebuilt Calendar's full month grid, year view and compact layout. Date-time popups combine one calendar with time columns; calendar ranges retain two calendars. Time rows use neutral hover, checkmarks and small persistent scrollbars. Today, Now and endpoint-clear actions use small outline buttons; confirmation remains solid.
- Reworked FileList rows, type fallbacks, image cards and status footers while retaining safe media / document URL handling. Transfer uses a neutral canvas and inset content panels. Fixed card Drawer overflow, lost keyboard focus and Escape at image-gallery boundaries, unhittable table resize handles, and clipped remote-error feedback on narrow tables.
- DataTable temporarily scrolls pinned columns with the other columns when their combined width exceeds the viewport, keeping cells and resize handles reachable. Pinning resumes when space permits without changing the application's `columnPinning` state.
- Image placeholders adapt their icon and message to available space. Empty, loading and failed images do not open previews. The viewer adds rotation in both directions, original-pixel 1:1 sizing, zoom up to 20 times original size, fit-to-window percentage controls and working thumbnail scrolling; its header shows only the image counter.
- ColorPicker uses segmented Tabs for formats, with unclipped stop focus and a fitting angle field. Swatch / text alignment follows the inline start and text formats have stable default widths. Pagination reuses internal button controls. Carousel arrows no longer scale, have no outline or shadow, and align to the content viewport.
- AvatarGroup cycles text avatars through five existing soft / readable color pairs by position. Standalone avatars, images, default icons and the +N counter retain their colors. Synchronized bilingual examples, AI exports, design tokens, SVGs and the Figma plugin resources.

### Migration

- This `0.x` minor release changes public APIs, defaults and appearance. Review the following for the features your application uses.
- AppBar, Toolbar, BottomNavigation and CommandPalette are removed, including their types, scoped defaults and component / stylesheet subpaths. Compose page structure with Layout, Flex, Menu and Button; implement command search in the application or use a dedicated solution.
- Button accepts solid / outline / text / link, defaults to outline instead of solid, and removes soft. Secondary actions can omit variant; use text for borderless actions. SplitButton, FloatButton and button prop slots use the same public variant type.
- Tag removes solid and retains soft / outline. Its default color is primary, including an explicit color="default". A 6px dot is enabled by default; set `dot={false}` for text-only labels. CheckableTag / TagGroup use outline when unselected and soft when selected. All three remove bold and use scoped fontWeight (500 by default), with small-radius corners; use explicit styles for other weights.
- Badge removes status / text. Use Tag for status labels, or count / dot with color for badges. CheckboxGroup removes minCount / maxCount; enforce count limits with controlled value / onChange and application form validation.
- FeedbackType replaces error with danger. Use FeedbackTypeInput for legacy-compatible inputs. Feedback components still accept error but normalize it to danger and emit danger DOM classes; migrate styles / tests using --error classes. Form validation, Progress and Steps retain their error status names.
- Card removes divided and separates sections with spacing. Its default remains default; layered must be selected explicitly and does not render description. Menu retains only vertical layout, removes horizontal / inline usage, and defaults to raised instead of default. Set variant="default" for the flat appearance; collapsed submenus also use raised surfaces.
- Tabs retains top / bottom placement and removes left / right layouts. Overflow uses outline arrow controls. Card tabs have a soft selected surface without an outer rail; use type="segmented" for a muted rail and a content-surface slider.
- Modal and Drawer change divided from true to false; Drawer defaults to variant="card". Pass divided explicitly for separators. Modal, Drawer and Confirm no longer blur their backdrops by default; restore this with `<ConfigProvider maskBlur>`.
- DataTable removes stickyHeader (headers are always sticky) and caption; legacy JavaScript values are ignored. Bordered is a deprecated alias; use columnDividers. Defaults are layered, striped and without column dividers; striped={false} shows row separators. Shortcut data mode and useDataTable disable sorting by default: explicitly set options.enableSorting=true, then opt individual columns out. ManualSorting does not enable sorting implicitly; controlled sorting still needs state.sorting / onSortingChange. Supplied TanStack instances retain their own configuration.
- TimePicker, DateTimePicker and TimeRangePicker, their types, scoped defaults and independent component / stylesheet entries are removed. Use `<DatePicker picker="time" />`, `<DatePicker picker="datetime" />` and `<DateRangePicker picker="time" />`. Time-only values remain strings; dates / date-times remain Date objects. Multiple, maxCount and MultipleDatePickerProps are removed; date arrays are no longer accepted. Use DateRangePicker for ranges.
- Date / time fields use segments: completing digits advances; Tab / Space advances, Shift+Tab moves back, arrows select or step segments, and Tab from the last / Shift+Tab from the first leaves the field. Alt+ArrowDown enters the popup. Backspace / Delete clears a segment; selecting all and deleting immediately clears the committed value. Native input and composition distribute digits by segment and preserve selection. Function formats and formats without tokens retain text input.
- Valid input synchronizes the popup without prematurely committing other drafts. Invalid, incomplete, out-of-bounds or business-disabled drafts are cancelled on leaving the whole picker, restoring the committed value without onChange; failed Enter validation remains editable. Time-only modes commit valid drafts on outside click / Tab by default, or only on confirm / Enter with needConfirm. Date-time defaults to needConfirm=true and discards drafts on outside close. Escape cancels except an already committed select-all deletion. Calendar ranges commit when their endpoint is chosen. InputReadOnly blocks field typing, not popup edits.
- Time modes add inclusive minTime / maxTime in HH:mm[:ss], and minuteStep changes from 5 to 1. Date-time ranges add defaultTime, defaulting to `['00:00:00', '23:59:59']`. Date-time showSeconds changes from true to false; hidden seconds become zero and are omitted from display / FormData. Date-time ranges select the start before the end. All modes change panelVariant from plain to card; pass plain to retain the ordinary panel.
- Parsing additionally accepts slash / dot dates, YYYYMMDD, localized year-month-day text, quarter / week input and full-width characters, plus times such as 9:30, 930 and 14时5分. Impossible dates are still rejected. WeekStartsOn now determines the start of weekly Date values as well as display, while week numbering stays ISO; a value of 0 yields Sunday. Range hover uses leaf-date-picker__day--preview rather than the selected class.
- Standalone fields change from 100% width to 240px: Input, InputNumber, InputSearch, Select, AutoComplete, Cascader, TreeSelect and single date / time fields. Date ranges use 300px and date-time ranges 380px, or 440px with seconds / periods. Long single date-time formats use 280px and long time ranges 300px. Maximum width remains container-bound; FormField controls still fill their space and Textarea stays 100%. Set style.width='100%' for standalone full width. ColorPicker text defaults are HEX 144px, RGB 272px, HSL 296px and gradient 160px; instance width wins.
- Comfortable control heights change from 30 / 36 / 42px to 28 / 34 / 40px; compact uses 24 / 30 / 36px. Set theme.controlHeight to retain previous sizing. Body line height changes from 1.6 to 20px, with small 13px/18px and large 16px/22px. Numeric lineHeight in (0,4] remains a multiplier; other numbers are pixels and strings are CSS lengths.
- FontWeight and headingWeight accept only 400 / 500 / 700. Replace 600 with 500 for ordinary labels or 700 for strong headings. Ordinary component titles use fontWeight. Card / CardTitle use 14/20, 16/22 and 18/24px, with 500 for small / default and headingWeight for large. Labels are at least 12px; step indicators at least 24px (28px for large). Base radius changes from 10px to 8px; small / medium / large derive at 0.5 / 1.5 / 2 times the base.
- Default Card adds shadow-xs; layered Card / DataTable use shadow-sm only on inner content, and popups use shadow-md. Button horizontal padding derives from actual height times 0.42; explicit component padding wins. Default Form gaps change from 24 to 16px for comfortable and 16 to 12px for compact; automatic label width is capped at 40%. Configure gap / labelWidth to retain the previous layout.
- Colors use shared bases across light / dark appearances and purpose roles. Solid on-* foregrounds now default to white rather than choosing black / white automatically. For pale custom fills, explicitly set tokens.onPrimaryColor / onSuccessColor / onDangerColor / onWarningColor / onInfoColor. Update ConfigProvider's JavaScript configuration to regenerate colors; DOM style / class changes no longer trigger JavaScript derivation, and CSS expressions remain CSS expressions.
- Unconsumed percentage color variables are removed. Migrate historical *-surface-* / *-text-* / *-border-* to the relevant *-soft / *-ink / *-border role, and neutral structures to text-subtle, surface-raised, border-hover or divider as appropriate. These are not pixel-identical aliases. Neutral retains 100..900; explicit semantic palettes use light-3/7/9 and dark-1/3/7/9. Update custom CSS, Tailwind utilities and design resources without copying default colors into pages.
- Check custom DOM-dependent styles: Calendar uses leaf-calendar-view__* and gridcell aria-selected instead of old day classes / aria-pressed. FileList moves status into meta and adds main / footer / empty-icon; Transfer adds body; Pagination adds inner button content; Carousel moves arrows into viewport. ColorPicker format controls use role=tab / aria-selected instead of aria-pressed. These structural changes do not change their public props.
- Scrollbar persistent defaults to false; enabling it reserves a dedicated visible track. Scrollbar="always" remains an overlay, while hidden reserves no space. Time columns use sm / persistent. Confirm places its unbacked semantic icon beside the bold title, or beside the body when there is no title.

## 0.8.1 - 2026-10-20

### Improvements

- Table headers are bold with slightly muted text. Bordered headers use a white surface (the dark surface in dark mode), and all header bottom dividers are 1px.
- Stripes start on the first body row, and sorting icons sit immediately after header labels.

## 0.8.0 - 2026-10-20

### Added

- Standalone `CardTitle` / `CardTitleProps` reuses Card title styling outside a card. `size` controls visual size and `level` selects the semantic h1–h6 heading level, with native attributes, refs and scoped defaults through `ConfigProvider.components.CardTitle`. Internal Card titles continue to follow the card size.
- Statistic adds `animation`, `initialValue` and `duration`, counting from 0 over 1000ms by default and continuing subsequent updates from the currently displayed value. It supports custom formatters, starts after loading, and respects scoped motion speed and reduced-motion preferences. Server rendering outputs the target value, which is also available to assistive technology during animation. Countdown continues to update immediately.
- Tag, CheckableTag and TagGroup add `bold`, with instance props and scoped defaults. Tags use the theme's `headingWeight` by default; set `bold={false}` for regular weight.

### Improved and fixed

- Ordinary grouped DataTable rows expand and collapse with a height transition, retaining child controls and their state while maintaining striping across visible rows. Virtual tables, large tables and disabled motion switch immediately.
- Refined DataTable appearance: borderless tables now use stripes by default, with no outer corner rounding or tinted header and a 2px header divider. Bordered tables have a rounded frame and column separators. Striped tables omit row divider lines, and both plain and striped rows use subtle primary-color hover feedback.
- Menu applies selection and `aria-current` only to navigable leaf items, while parent items retain separate expansion feedback. Horizontal, sidebar and collapsed menus share consistent hover and pressed feedback, with adjusted submenu indentation, text hierarchy and row heights.
- Card titles use the theme heading weight, and Tag corners follow the scoped base radius. Card Tabs use a white selected surface in light mode and retain a raised surface in dark mode.
- Synchronized bilingual component guides, examples, scoped-default references, package entries and AI API exports. Table documentation now consistently uses DataTable.

### Migration

- This `0.x` minor release includes public API and default appearance changes. Review the following before upgrading.
- Public composable `Table`, `TableBody`, `TableCaption`, `TableCell`, `TableColumnHeader`, `TableEmpty`, `TableError`, `TableFooter`, `TableHeader`, `TableLoading`, `TableRow` and their types are removed. Use DataTable with `data + columns + rowKey`, or supply your own TanStack Table instance. Native table elements remain an option for static tables.
- `@ifhover/leaf-ui/table` now exports DataTable, its compound parts and types. Install `@tanstack/react-table@^8.21.3` before use. The existing `@ifhover/leaf-ui/table/tanstack` entry remains available. DataTable is not exported from the package root, and `@ifhover/leaf-ui/table/style.css` now supplies DataTable styles.
- Replace `TableRowProps` / `TableCellProps` with `DataTableRowProps` / `DataTableCellProps` from the table subpath for `getRowProps` / `getCellProps`. All `Table*` defaults are removed from `ConfigProvider.components`; use `components.DataTable` for presentation defaults and the corresponding callbacks for row and cell attributes.
- DataTable changes the `striped` default from `false` to `true`; set `striped={false}` to disable stripes and show row dividers. Statistic animates numeric values by default; set `animation={false}` or `duration={0}` to display the target immediately. Tags are bold by default and use the base radius (10px by default); set `bold={false}` for regular weight and configure corners explicitly through `theme.components.Tag.borderRadius` when needed.

## 0.7.0 - 2026-10-19

### Added

- Form accepts `layout="settings"`: labels and descriptions sit on the left, controls retain their natural width on the right, rows have separators, and narrow screens stack the content. FormField adds independent `description` and `layout` props; use `layout="vertical"` for full-width controls such as textareas. Descriptions and help / errors are associated with the control separately.
- `MenuGroup` / `MenuGroupProps` provides a titled, accessibly named group for menus or custom sidebar content, with scoped defaults, native attributes and a ref. Menu data groups support ReactNode titles and keyboard navigation across groups while skipping disabled items.
- Theme tokens add global `borderWidth`, `controlShadow` and `surfaceShadow`, plus component border widths and text, background, border and shadow overrides for `hover` / `active` / `focus` / `disabled` states. Nested state overrides merge by field and retain the focus outline.
- Tabs adds `block` for equally sized tabs across the available width. `TabItem.children` is optional, allowing a tab bar without panels. AutoComplete, Cascader and Mentions add `popupWidth` / `popupMaxWidth`, sharing trigger-width, content-width and explicit-width rules with Select and TreeSelect.

### Improved and fixed

- Reworked horizontal Menu and collapsed-sidebar navigation popups with consistent titles, groups, separators and selection feedback. Collapsed sidebars open to the side and fall back below when space is limited, with RTL support and highlighted current pages and parents. Fixed entering and leaving grouped submenus with arrow keys.
- Dark themes preserve an explicit primary color for solid fills and derive readable text, selection indicators, focus and necessary boundaries by purpose. Solid primary fills choose black or white text automatically. Fixed selected surfaces and tags turning black after CSS color expressions were resolved; nested themes and popups update together.
- Global borders and control / surface shadows apply consistently to supported components, with thicker borders included in control and popup geometry. Fixed reset themes in portals inheriting outer shadows again and hover states overriding pressed feedback.
- More internal scrolling regions use Scrollbar, including Tabs, Tree, VirtualList, Textarea, sidebars, drawers and command palettes, while retaining semantics, focus, and native textarea selection and resizing.
- Card Tabs use consistent 3px padding and gaps, a neutral background and a raised selection, without scaling when pressed. Soft buttons use a neutral tint, with pale red backgrounds and red text for danger states. Refined Steps connectors, single-ring Avatar edges, Table header separators and row-hover surfaces.
- Updated bilingual documentation navigation, search and narrow-screen drawers, with better page / anchor retention during language changes and improved source expansion and copying. The theming guide includes five copyable configurations: default, illustration, Windows XP, Material and neumorphic. Design tokens and Figma resources are synchronized.

### Migration

- This `0.x` minor release includes API and default appearance changes. Review the following before upgrading.
- Segmented, `SegmentedProps`, `SegmentedOption` and their component / stylesheet subpaths are removed. Use `Tabs type="card"`; replace `options` with `items`, option `value` with `key`, and `value` / `defaultValue` with `activeKey` / `defaultActiveKey`. `block` still fills the available width with equal items. Tabs does not submit a form field; manage a separate field in the application when native form submission is required.
- Button removes `variant="ghost"`; use `variant="soft"`. Scoped Button defaults and related variant types follow this change. Other components, such as Pagination, retain their own `ghost` appearance.
- Select and TreeSelect popups now match the control width by default, and `popupMaxWidth` no longer defaults to 420px. Set `popupWidth="auto"` for content sizing, which may be narrower than the control. Set `popupMaxWidth` explicitly when needed; all modes remain constrained by the viewport.

## 0.6.0 - 2026-10-16

### Added

- `ConfigProvider.components` supplies scoped defaults for public components, compound parts and the Confirm API. Instance props override inner and outer scopes; `undefined` inherits and a `null` component entry clears inherited defaults. Configuration updates preserve uncontrolled values, DOM identity, focus and form semantics.
- BCP 47 language tags, explicit fallback chains and custom `translations` JSON, with built-in Simplified Chinese, Traditional Chinese, English, Japanese and Korean. Variable sentences support ICU arguments and plurals. Translation types, JSON Schema, all five resource files and the `leaf-ui-check-translations` CLI are available.
- A public `Flex` layout component, the Tailwind CSS 3 preset `@ifhover/leaf-ui/tailwind` and the Tailwind CSS 4 theme entry `@ifhover/leaf-ui/tailwind.css`, sharing regional colors, sizing, spacing and motion variables.
- Card adds a large size and integrated `tabs`; FileList supports text, picture and picture-card layouts; Pagination adds `outline` / `ghost` appearances and a boolean `showTotal` for localized totals.

### Improved and fixed

- Default controls use a 36px height, with 30px / 42px small and large sizes and a 30px compact baseline. Forms, date and time panels, virtual-row estimates and card Tabs follow the same sizing rules.
- Browser entries automatically load shared foundation and used component styles, without a manual CSS import. CSS-free Node entries and the complete static stylesheet remain available, with expanded Next.js, TanStack Start and server-rendering guidance.
- Consistent neutral candidate feedback, wrapped and collapsed selection tags, Menu and Tabs corners, card surfaces, borderless tags and pagination feedback. Tab content switches immediately while selection indicators retain their movement.
- Fixed the first input being lost after FormField validation, selected Tab text ignoring the theme color, TreeSelect expansion and option activation, reopened selector carets and narrow multi-selection layouts.
- Fixed quick jumps overriding another pagination action and duplicate page / page-size callbacks. Internal controls no longer inherit unrelated public component defaults that accidentally change submission, read-only or disabled behavior.
- Reworked bilingual introductions, getting started, theming, internationalization, API references and focused examples. Component filtering, persisted theme and package-manager preferences, narrow and dark layouts, and source expansion improve documentation browsing.

### Migration

- This `0.x` minor release includes API and default appearance changes. Review the following before upgrading.
- `ConfigProvider.messages`, `textMessages` and `LeafMessages` are removed. Use language-indexed `translations` with `LeafTranslation` / `LeafTranslations`. List language fallbacks explicitly in the `locale` array; the final fallback is built-in English.
- `ImageCropper`, `SignaturePad`, their types and component / stylesheet subpaths are removed. Integrate a dedicated dependency in the application when cropping or signing is required.
- Card removes `hoverable`. Tag removes `variant="outline"`; use the default `soft` or `solid`. Pagination now uses outlined controls by default; set `variant="ghost"` to retain borderless controls.
- Set `theme={{ controlHeight: 40 }}` through `ConfigProvider` to retain the 0.5.0 control-height baseline. Continue using `@ifhover/leaf-ui/styles/all.css` when managing SSR styles explicitly.

## 0.5.0 - 2026-10-12

### Added

- The npm package moves to `@ifhover/leaf-ui`, matching the GitHub maintainer account. Previous package releases and documentation snapshots remain available. Version navigation and the AI Skill resolve documentation using the installed package name and version.
- Composable `Table` and an optional `DataTable` adapter, with sorting, filtering, selection, pagination, pinned columns, resizing, grouping, expansion, editing, virtual rows and row / column reordering. Import the adapter from `@ifhover/leaf-ui/table/tanstack` and install `@tanstack/react-table` separately.
- `Scrollbar` provides overlay tracks without consuming content width, with dragging and keyboard controls. Table, Modal, Cascader and ScrollArea share this implementation.
- Button supports `variant="link"`. Checkbox, Radio and their groups offer card and list appearances with descriptions, icons and supplementary content. Card, Modal and Drawer support descriptions and section styling.
- Progress supports an enabled-by-default `active` shimmer within the filled portion of incomplete linear progress. It can be disabled and respects reduced-motion preferences.

### Improved and fixed

- Default controls use a 40px height, with 34px / 46px small and large sizes. Button padding derives from height; popup options and form spacing follow the updated scale. Content cards use flat surfaces and the base radius, while dialogs retain a larger outer radius.
- Buttons use an outer wave for activation and smooth hover / press color changes. Text and link buttons omit the wave. Brighter warning colors, dialog sections, compact footers, Confirm body icons, and Alert / Result alignment are consistent.
- Named ESM imports from the root load component styles on demand in verified Vite and Rspack production builds. Root and subpath imports share component identity and context; default Node entries remain free of CSS for server rendering.
- Fixed popup selection / hover color changes, transient Cascader overflow, stretched or overly offset badges, and narrow-table scrolling with page scroll chaining. Headers are sticky by default; a height limit enables scrolling within the table body.
- Refined bilingual documentation, home, navigation and example layouts. Code examples include only the source needed for the current demo, omit documentation-only language props, and expand / collapse with a short transition and gradient mask. Getting started combines installation and basic usage.

### Migration

- Install `@ifhover/leaf-ui` and replace application imports from `@sudden3/leaf-ui`, including CSS paths. The new scope starts at 0.5.0; the legacy scope remains at 0.4.2.
- Import `@ifhover/leaf-ui/styles.css` once at the application entry for theme variables, shared popups and Confirm / Message / Notification / LoadingBar services. It no longer contains all component CSS. Use `@ifhover/leaf-ui/styles/all.css` for a complete static stylesheet. Component subpaths remain available for CommonJS or bundlers that cannot prune root-entry CSS.
- Button removes the `soft` variant; use `outline`. Set `theme.controlHeight` through ConfigProvider to retain a shorter control height.
- Confirm now uses only `useConfirm().confirm(options)`. The controlled `Confirm` component and `ConfirmProps` are removed, and confirmation options no longer inherit the full Modal API. Use Modal for complex content, custom footers or controlled visibility; use `type="danger"` for destructive confirmations.
- Standalone `Sortable`, `List` / `ListItem` and `OrgChart`, their types and subpaths are removed. Use native layout for lists. Reordering within Tabs, Tree and DataTable remains available.

## 0.4.2 - 2026-10-08

### Fixed

- Coordinated nested corner geometry for Select, AutoComplete, Mentions, Dropdown and other popup options. Inner radii derive from the surface radius, padding and border; default options change from 6px to 9px for consistent inner and outer curves.
- Kept Menu, card Tabs, Segmented, ColorPicker format buttons and moving highlights consistent. Cascader, TreeSelect and TimePicker include their additional insets; independent controls retain their semantic radii.
- Fixed Dropdown highlight edges after custom padding, including asymmetric padding, RTL, square themes, nested theme overrides and live theme updates while a popup is open.

### Theme configuration

- Set shared popup `borderRadius` and `padding` through `theme.components.Floating`; local `Dropdown` settings take precedence. Component padding accepts numbers, CSS lengths and 1–4 value shorthand. Existing component props remain compatible; no application migration is required.

## 0.4.1 - 2026-10-07

### Fixed

- Restored subtle centered press scaling for every `Button` variant, button groups and application-navigation buttons. Buttons return smoothly after release or pointer exit without an additional position shift.
- Disabled and loading buttons do not scale. Regional motion settings, nested overrides, portals and system reduced-motion preferences remain consistent.

## 0.4.0 - 2026-10-07

Consistent component visuals and interactions, global density settings, portable theme colors, and complete application examples, design resources and accessibility guidance.

### Added

- `ConfigProvider` accepts `density="comfortable" | "compact"`, with nested inheritance and overrides. Portals retain their region's density; explicit component and theme sizes take precedence.
- `ConfigProvider` accepts `maskBlur`, enabled by default. Use `maskBlur={false}` to disable background blur on dialog and drawer masks.
- Theme tokens for subtle text, raised surfaces, hover borders, smaller shadows and spring easing.
- Project-management and team-settings examples, an interactive accessibility workbench, and browser compatibility and design-standard guides.
- DTCG / Tokens Studio tokens, editable SVG resources, and a downloadable local Figma import plugin.

### Improved

- Consistent light and dark surfaces, borders, focus, state feedback and spacing; clearer Alert, Result, file-list and image-cropper presentation.
- JavaScript derives colors from the theme, with static default palettes. Component and documentation styles no longer require CSS `color-mix()`; nested themes and portals stay synchronized.
- Continuous selection indicators in Tabs and Segmented, smoother expansion and content-height changes, and motion that respects regional settings and system reduced-motion preferences.
- Modal uses 20px vertical padding and retains 24px horizontal padding, with aligned titles, forms and actions. Drawers no longer bounce after opening, and masks blur gradually.
- Refined layout, form, bottom-navigation and number-input examples, a wider documentation search entry, and refreshed home and example previews.

### Fixed

- Buttons no longer shift after pressing, releasing and leaving. Message icons and text no longer shake after appearing.
- Notification close buttons reserve space only in the title row, leaving body text and actions unaffected.
- Narrow-screen dialog and time-range overflow, disabled time-option handling, and stale asynchronous confirmation results affecting a reopened dialog.
- Improved nested-popup focus and keyboard behavior, and React 18 compatibility for inert attributes and refs.

### Usage notes

- Set colors through `ConfigProvider`'s `theme` / `tokens` to keep derived variables synchronized. Overriding only a base CSS color variable does not recompute all derived colors.
- Pass concrete colors for consistent SSR output. Colors using `var(...)` resolve and synchronize after browser mounting.
- The default density remains `comfortable`. Disable mask blur on performance-sensitive pages; `theme={{ motion: false }}` disables regional motion.
- `Slider` no longer shows standalone value text by default. Set `showValue` to retain that display; hover hints remain available through `tooltip`.
- Accessibility and compatibility guides distinguish automated checks from manual acceptance. Screen readers, physical devices and actual Figma imports still require manual verification.

## 0.3.0 - 2026-10-05

More layout, navigation, media and application components, refined uploads and image previews, and shared application-level feedback configuration.

### Added

- `Layout`, `Grid`, `Row`, `Col`, `Space`, `ScrollArea` and `Masonry` for page and content layouts.
- `Segmented`, `Menu` and `BackTop` for view switching, hierarchical navigation and returning to the top.
- `Descriptions`, `Image`, `ImagePreview`, `ImagePreviewGroup`, `QRCode`, `Timeline`, `VirtualList` and `OrgChart`.
- `Transfer`, `InputOTP`, `InputMask` and `TimeRangePicker`.
- `Notification`, `Popconfirm`, `ErrorBoundary`, `LoadingBar`, `InfiniteScroll` and `Sortable`.
- `Upload`, `FileList`, `ImageCropper` and `SignaturePad`. File lists show names, optional sizes, file-type icons, downloads, and image or video previews.
- Button groups and split buttons, input groups and search inputs, avatar groups, checkable tags and tag groups, checkbox groups, `FormGroup`, `FormList` and `FormErrorSummary`.

### Improved

- Menu submenus animate opening and closing, and sidebar widths transition when collapsed. Closed items are excluded from keyboard navigation, and transitions respect reduced-motion preferences.
- Image previews have refined toolbars, navigation and thumbnails. Crop regions support dragging and edge resizing in a square container by default.
- `ConfigProvider` hosts confirmations automatically. Components call `useConfirm()` directly; requests are queued and retain the calling region's theme and language.
- Select supports option groups and creating options. DatePicker supports year, quarter, month and week selection, plus custom disabled dates.
- Tree supports asynchronous loading and drag-and-drop moves. Tabs supports adding and closing tabs. Textarea supports automatic height and character counts.
- More documentation interactions use Leaf UI components. Installation is included in the quick-start guide, and overview thumbnails no longer open image previews.

### Fixed

- Image previews no longer jump when navigating between images.

### Migration notes

- `useConfirm()` and `useMessage()` no longer return or support `contextHolder`. Remove its destructuring and rendering, place one `ConfigProvider` at the application entry, and call `{ confirm }` or `{ message }` from child components.
- Without `ConfigProvider`, use `ConfirmProvider` or `MessageProvider` at the entry. Hooks report a clear error when their provider is missing.
- New components and their prop and data types are exported from `@sudden3/leaf-ui`. The stylesheet entry remains `@sudden3/leaf-ui/styles.css`.

## 0.2.0 - 2026-10-05

More everyday components, consistent theme configuration and simpler message usage.

### Added

- `ConfigProvider` for scoped themes, base sizes, appearance and Chinese / English configuration.
- `Form` and `FormField` with validation feedback, custom label widths and automatic alignment.
- Date-time and date-range pickers with multiple date granularities, manual input and time confirmation; 12-hour time selection.
- Steps, Breadcrumb, Pagination, Tabs, Tag, Badge, Avatar, Card, Collapse, Divider, InputNumber, Slider and Rate.
- Modal, Drawer, Confirm, Dropdown, Alert, Message, Result, Loading, Skeleton, Progress, Tooltip and Popover.
- Calendar, ColorPicker, Tree and TreeSelect.
- Bilingual documentation, theming and SSR guides, and a changelog.

### Improved

- `ConfigProvider` hosts messages automatically. `useMessage()` no longer requires rendering a `contextHolder`. Components share a queue while keeping their regional theme and language.
- `Select` supports multiple selection, search and custom popup widths. Its entire trigger area is clickable.
- Date ranges preview the hovered interval. Date panels support month and year navigation.
- `Input` supports password visibility controls, `Avatar` supports images and error fallbacks, and `Rate` supports colors based on the score.
- Fullscreen Calendar improves the presentation of dates, events and selection.
- Dialogs, popups and messages animate opening, closing and position changes. Panels have refined header, body and footer spacing.
- Component documentation includes linked type tables and clearer, grouped examples.

### Fixed

- Popup flickering after selection, overlapping option hover states, and poor text contrast on selected disabled calendar dates.

### Usage notes

- Use `ConfigProvider` to customize themes. CSS variables let application components reuse styles from their current region.
- Place a `ConfigProvider` or `MessageProvider` at the application entry, then call `useMessage()` in your components. Existing `contextHolder` usage remains compatible.
- `Result` supports empty, success, warning and other states. Existing `Empty` usage remains compatible.
- TimePicker accepts manual input. Selections in its popup are committed after confirmation; date-time and date-range pickers use the same interaction.

## 0.1.0 - 2026-10-03

Initial release.

- Button, Input, Textarea, Checkbox, Radio, RadioGroup and Switch.
- Select, DatePicker, TimePicker, AutoComplete and Cascader.
- Button icons, loading, disabled and danger states; controlled values, form submission and keyboard interaction for input and selection controls.
- A green default theme, consistent sizes, reusable style variables and scoped popup themes.
- React 18 / 19 support, TypeScript declarations, ESM, CommonJS and a standalone stylesheet.
