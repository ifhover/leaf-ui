# Leaf UI Mobile Design Guidelines

Compact architectural rules for building mobile interfaces with `@ifhover/leaf-ui-mobile`. Query `docs.mjs --api <Name>` for full TypeScript props and `--guide theming` / `--guide design-standards` for complete reference tables.

## 1. Surface Hierarchy & Token Roles

- **Two-tier canvas rule**: Prefer a muted page canvas (`--leaf-m-surface-muted`) behind crisp inset card groups (`<Form surface="white" inset>`). When a page uses a white canvas (`--leaf-m-surface`), switch cards to `surface="muted"`.
- **Borderless navigation**: Both `NavBar` and `Tabs` ship with `bordered={false}` by default. Keep top bars seamless against gray content below; only enable `bordered` when white headers sit directly above white scrollable text.
- **Always use semantic CSS variables**:
  - Text: `--leaf-m-text` (primary), `--leaf-m-text-muted` (secondary), `--leaf-m-text-subtle` (placeholder/caption).
  - Surfaces & lines: `--leaf-m-surface`, `--leaf-m-surface-raised`, `--leaf-m-surface-muted`, `--leaf-m-divider`, `--leaf-m-border`.
  - Brand & feedback: `--leaf-m-primary` / `-hover` / `-active` / `-soft` / `-on-primary`, plus `--leaf-m-success*`, `--leaf-m-warning*`, `--leaf-m-danger*`.
- **Automatic desktop token inheritance**: Every `--leaf-m-*` color token falls back to `var(--leaf-color-*, ...)`. Override `--leaf-color-*` to theme both desktop and mobile together, or target `[data-leaf-theme="dark"]` / `:root` with `--leaf-m-*` for mobile-specific tuning.

## 2. Typography, Form Rhythm & Anti-Wrap Rules

- **Right-aligned form rows**: Set `<Form surface="white" align="right">` (default) with borderless `<Input variant="plain" />` inside `<FormItem>`. Reserve `Input variant="filled"` for standalone login/filter fields outside `FormGroup`, and `SearchBar` for search headers.
- **Prevent orphan 1-character wrapping**:
  - Keep horizontal labels concise (typically 2–5 Chinese characters or short English nouns).
  - Default `labelWidth="auto"` expands cleanly up to `55%` of the row; if multiple labels require longer explanations, configure a shared `labelWidth` or `layout="vertical"` rather than letting one label wrap awkwardly by a single word.
- **Breathing room between groups**: Give `FormGroup` section headers clear top separation (`16px–20px` above group titles) so headings never crowd the preceding section or `NavBar`.
- **Restrained clear icons**: Do not add `clearable` to every settings `Input`. Only enable `clearable` on active search bars (`SearchBar showCancel`) or fields frequently re-typed.
- **Full-row touch targets**: Wire clickable `FormItem` rows with `onClick` (auto-shows trailing chevron unless `arrow={false}` is set). For single-image avatar rows, pair `<FormItem center onClick={() => avatarRef.current?.trigger()}>` with `<ImageUploader ref={avatarRef} maxCount={1} shape="circle" />`.

## 3. Safe Area, Viewport & Scroll Separation

- **Viewport meta requirement**: Mobile HTML documents should declare `<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover" />`.
- **Automatic inset components**:
  - Top inset (`--leaf-m-safe-area-top`): `NavBar` (`safeAreaInsetTop` when fixed/full-bleed), top `Popup`, top `Toast`, `ImagePreview`.
  - Bottom inset (`--leaf-m-safe-area-bottom`): `TabBar` (`safeArea` default `true`), `ActionBar` (`safeArea` default `true`), bottom `Popup` / `ActionSheet`, bottom `Toast`, `ImagePreview`.
  - **Nested bar rule**: Inside a bottom `Popup` or side drawer that already handles safe-area insets, pass `<ActionBar safeArea={false} />` to prevent double bottom spacing.
- **Separate fixed chrome from scroll containers**:
  - Never put `NavBar`, `Tabs`, `SearchBar`, `FilterBar` or bottom `ActionBar`/`TabBar` inside `PullToRefresh`.
  - Mount headers/tabs/filters in a non-scrolling header region and give the list body an isolated flex-1 `overflow-y: auto` container wrapping `<PullToRefresh>` + items + `<InfiniteScroll disabled={refreshing} />`.
- **Filter overflow cues**: `FilterBar` keeps its action buttons evenly distributed at top and delegates active criteria chips to `FilterBarTags`, where chips scroll horizontally on the left with directional gradient shadows while the clear button stays pinned on the right.

## 4. Motion, Overlays & State Feedback

- **Progressive backdrop blur**: `Popup`, `ActionSheet` and `Confirm` default to `maskBlur="gradient"` with smooth blur-radius + opacity transitions on enter and leave.
- **Backdrop Root guard**: Never apply `opacity`, `transform`, `filter` or `will-change` to an ancestor wrapping an active overlay backdrop unless isolated properly; doing so creates a CSS Backdrop Root that flattens `backdrop-filter`.
- **Picker loading & empty closure**: Enable `loading` on `Picker` / `PickerView` while keeping the header title steady—an opaque fading overlay conceals unready wheel columns with loading text below the spinner. Empty `options`/`columns` automatically render a compact `Result status="empty"`.
- **Confirm & Button discipline**: `Confirm` always renders horizontal `divided` or `pill` buttons (no vertical stacking). `Button` always renders pill-shaped (`border-radius: 999px`) and cross-fades label text when toggling `loading`.
