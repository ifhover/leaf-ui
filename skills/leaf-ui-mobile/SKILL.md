---
name: leaf-ui-mobile
description: Build, review and fix mobile H5 React interfaces using @ifhover/leaf-ui-mobile. Enforces Leaf UI Mobile visual hierarchy, touch ergonomics, safe-area rules, progressive backdrop blur and anti-patterns alongside live API/template retrieval.
license: LicenseRef-MITNC-1.0
metadata:
  version: "1.2.1"
  source: https://github.com/ifhover/leaf-ui
---

# Leaf UI Mobile

Build mobile H5 interfaces with `@ifhover/leaf-ui-mobile` on demand, grounded in neutral surface hierarchy, touch ergonomics, progressive backdrop blur and verified component APIs.

## Core Design Philosophy

- **Surface hierarchy over borders**: Pair a muted gray page canvas (`--leaf-m-surface-muted`) with pure white inset cards (`Form surface="white"`), or flip to `Form surface="muted"` on white pages. `NavBar` and `Tabs` default to `bordered={false}`—avoid stacking extra borders and drop shadows.
- **Touch-first ergonomics**: Make whole form rows and single-avatar uploaders clickable (`FormItem onClick` + `ImageUploaderRef.trigger()`), right-align form values (`Form align="right"` with borderless `Input variant="plain"`), and keep field labels concise so text never wraps by one orphan character.
- **Safe-area & separated scrolling**: Keep `NavBar`, `Tabs`, `SearchBar` and `FilterBar` outside scrollable containers so `PullToRefresh` and `InfiniteScroll` scroll cleanly below them. Honor `viewport-fit=cover` with `TabBar` and `ActionBar`.
- **Restrained motion & progressive depth**: Pill `Button` and `Picker` fade text transitions cleanly; empty `Picker` automatically delegates to `Result status="empty"`. Overlays (`Popup`, `ActionSheet`, `Confirm`) use `maskBlur="gradient"` with horizontal `Confirm` actions and restrained opacity/blur easing—no bounce, scale-hover or glow.

## Build Workflow

1. **Read Design Guidelines & Patterns**: Before creating screens or refactoring layouts, read [references/design-guidelines.md](references/design-guidelines.md) and [references/patterns.md](references/patterns.md). Query `--guide design-standards` for the full authoritative guide when needed.
2. **Query Latest API & Template Docs**: Run `node <skill-directory>/scripts/docs.mjs` against `https://ifhover.github.io/leaf-ui/mobile/` (optionally pass `--project <app>` to inspect local declarations):
   ```bash
   node <skill-directory>/scripts/docs.mjs --list
   node <skill-directory>/scripts/docs.mjs --guide design-standards
   node <skill-directory>/scripts/docs.mjs --guide getting-started
   node <skill-directory>/scripts/docs.mjs --guide theming
   node <skill-directory>/scripts/docs.mjs --template settings
   node <skill-directory>/scripts/docs.mjs --api Picker
   ```
3. **Compose with Real Primitives & Semantic Tokens**: Use exact `@ifhover/leaf-ui-mobile` exports and `--leaf-m-*` / `data-leaf-theme` tokens instead of hand-rolled lookalike controls or desktop `@ifhover/leaf-ui` APIs.
4. **Verify Touch, Safe-Area & Dark Mode**: Check light/dark appearance switching, scroll isolation, single-line labels, horizontal action bars, and run the target project's typecheck/build/test commands.

## Component Selection Matrix

| Use Case | Primary Components | Key Composition Notes |
| --- | --- | --- |
| **Settings & Data Entry** | `Form`, `FormGroup`, `FormItem`, `Input`, `TextArea`, `Switch`, `Checkbox`, `CheckboxGroup`, `CheckList`, `Selector`, `ImageUploader` | Gray page + `Form surface="white"`, `align="right"`, concise labels; whole-row click for `FormItem` & avatar upload; `Checkbox` supports `indeterminate` & `CheckboxGroup`. |
| **Top Bars, Switching & Filtering** | `NavBar`, `Tabs`, `Segmented`, `SearchBar`, `FilterBar`, `FilterBarTags`, `Tag` | Borderless `NavBar`/`Tabs`; `NavBar` supports scroll-driven `backgroundOpacity` / `titleOpacity`; `Segmented` for compact view toggles (`block` for equal width); `FilterBar` keeps right clear button fixed. |
| **Scrollable Feeds & Lists** | `PullToRefresh`, `InfiniteScroll`, `Tabs`, `Tag` | Keep fixed headers/`Tabs`/`FilterBar` outside; wrap only list items + `InfiniteScroll` in `PullToRefresh`; disable `InfiniteScroll` while refreshing. |
| **Content Display & Progress** | `Avatar`, `Collapse`, `CollapsePanel`, `Steps`, `NoticeBar` | `Avatar` handles fallback (`fallback`/`icon`/initials); `Collapse` defaults to inset `surface="white"` (`accordion` optional); `Steps` supports `horizontal`/`vertical` timelines; `NoticeBar` supports semantic `tone`, `closable` & `expandable`. |
| **Pickers & Bottom Sheets** | `Picker`, `PickerView`, `DatePicker`, `DatePickerView`, `Calendar`, `CalendarView`, `Popup`, `ActionSheet` | Opaque loading panel + auto `Result` empty state in `Picker`; `ActionSheet` auto-triggered by `ImageUploader` item taps. |
| **Feedback, Loading & Media** | `Toast`, `Confirm`, `Result`, `Skeleton`, `SkeletonParagraph`, `SpinLoading`, `ImagePreview`, `Button` | Mount `Mobile*Provider` hooks for imperative calls; horizontal buttons only in `Confirm`; use `Skeleton` (`loading`) for placeholders and `SpinLoading` for spinners; pill `Button` with fading loading text. |
| **Bottom Navigation & Bars** | `TabBar`, `ActionBar` | Built-in `--leaf-m-safe-area-bottom` insets (`safeArea={false}` when nested inside a padded `Popup`). |

## Hard Rules & Anti-Patterns

- **Never mix desktop APIs**: Do not use `@ifhover/leaf-ui`'s `ConfigProvider`, `Modal`, `Drawer` or `Table` on mobile H5 screens; mobile uses `data-leaf-theme`, `--leaf-m-*` tokens and `Mobile*Provider`.
- **Never wrap cards in heavy borders or shadows**: Rely on surface contrast (`--leaf-m-surface-muted` vs `--leaf-m-surface`) with hairline `--leaf-m-divider` inside `FormGroup`.
- **Never square off `Button` or stack `Confirm` vertically**: Keep pill buttons and horizontal `divided` / `pill` `Confirm` layouts.
- **Never spam `clearable` on every `Input`**: Reserve clear buttons for `SearchBar` or high-frequency search/reset inputs.
- **Never hardcode hex colors**: Always bind `--leaf-m-*` (which automatically fall back to `--leaf-color-*`) so `data-leaf-theme="dark"` flips cleanly.
- **Never ignore safe areas or hardcode `34px`**: Set `viewport-fit=cover` and rely on `--leaf-m-safe-area-top` / `--leaf-m-safe-area-bottom`.
- **Never nest `Tabs` inside `PullToRefresh`**: Only list items + `InfiniteScroll` belong inside the scrollable pull-to-refresh container.
- **Never wrap `Backdrop` in `opacity`/`transform`/`will-change`**: Creating an intermediate backdrop root breaks multi-tier `backdrop-filter` progressive blur.
- **Never let labels wrap by one orphan character**: Tighten wording (2–5 chars) or switch the group to `Form layout="vertical"`.

## Progressive References

- [references/design-guidelines.md](references/design-guidelines.md): Token roles, form rhythm, scroll/safe-area architecture and progressive blur constraints.
- [references/patterns.md](references/patterns.md): Ready-to-use composition skeletons mapped to online `--template` pages.
- Retrieve exact props via `node <skill-directory>/scripts/docs.mjs --api <Export>` instead of guessing; never download `llms-full.txt`.
