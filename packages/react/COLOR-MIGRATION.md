# Leaf UI color migration

## 0.18.0 configuration and variable migration

- Configure all six bases through ConfigProvider: `primaryColor` (including `'neutral'` for adaptive light `#0d0d0d` / dark `#f5f5f5` primary & inverted `on-primary`), `tokens.successColor`, `tokens.dangerColor`, `tokens.warningColor`, `tokens.infoColor`, and `tokens.neutralColor`. Update JS theme configuration to regenerate colors. DOM style/class changes no longer trigger JS derivation; CSS expressions remain CSS expressions and are not reinterpreted during hydration.
- All solid `on-*` foregrounds default to white (except `'neutral'` primary in dark mode, where `primary` becomes `#f5f5f5` and `on-primary` inverts to `#0d0d0d`), including bright custom fills. Set `onPrimaryColor`, `onSuccessColor`, `onDangerColor`, `onWarningColor`, or `onInfoColor` to `#000000` when dark ink on a custom fill is needed. Soft ink remains separate.
- Zero-consumer CSS variables are pruned from global stylesheet / `deriveColors()` / Tailwind outputs (neutral `100..900`, semantic `light-N`/`dark-N` shades, `primary-indicator`, `primary-focus`, `primary-fill-border`, `primary-ink-hover`/`primary-ink-active`, `danger-link-hover`/`danger-link-active`, `*-soft-active`, `success-border`, `info-border`, and 5 unused `primary-alpha-*` recipes), leaving 51 active global tokens + 5 retained optical recipes in `src/color-recipes.ts`. `generateColorScale`, `neutralColorScale`, and `generateColorShades` remain exported JS utilities for runtime/docs calculations.
- Solid buttons follow primary hover and active colors. Outline buttons use neutral surfaces and borders. Explicit component state overrides take precedence.
- Semantic ink preserves the original base when readable on all applicable surfaces; otherwise `generateColorShades` selects readable adjustments. Soft labels use `primary-ink`. Primary links, solid fills and indicators use `primary`.
- Tabs segmented tracks (`surface-muted`) and inset picker canvases share `surface-muted`. Set `tokens.mutedSurfaceColor` to an exact color such as `rgb(244, 243, 239)`. Selected Tabs sliders (`surface` + `shadow-sm`), Card surfaces, Card/Drawer footers, and default pickers retain `surface` or `transparent`; explicit component backgrounds remain authoritative.

Source-level review updated for the `0.18.0` monochrome redesign.

- Source: 57 public component directories / component inventories (including split `button-group` and `link-button`).
- Every public export has an assigned color responsibility. The four source outcomes are shared family, inherited responsibility, no color responsibility, and explicit local exception.
- "Reviewed" means the source ownership and token path were inspected. It does not mean that all exports received a separate browser visual check.

## Shared family contract

- `field` / `field-states` / `field-status` / `field-ring-variables`: shared `field-surface` with a neutral outline by default (80% `border`, 20% `border-hover`) and a flat muted alternative, primary hover (`primary-hover` by default; `border-hover` for `$focus: neutral`), primary focus by default (`$focus: primary` using `primary` + 2px 10% ring; explicit `$focus: neutral` supported), and validation precedence (border + 2px 10% ring) for `autocomplete`, `cascader`, `colorpicker`, `datepicker`, `input`, `inputnumber`, `select`, `textarea`, and `treeselect`.
- `choice` / `choice-states` / `choice-surfaces`: shared choice geometry and state order for `checkbox`, `radio`, and `switch` (`border-hover` resting border, `primary` unchecked hover for Checkbox and Radio, `primary`/`on-primary` checked).
- `floating-paint` and shared floating/backdrop helpers: popup surfaces and portal paint for fields, menus, popovers, tooltips, pickers, and overlays.
- `danger-soft-feedback-family`: `--leaf-danger-soft-background` maps to `danger-soft`; `--leaf-danger-soft-active-background` maps to `danger-soft-hover`. This is soft danger feedback, not a synonym for danger ink or danger indicators.
- `accent-halo-family`: shared `--leaf-color-primary-alpha-20` focus halo for `slider` thumb `:focus-visible`. It does not replace a solid keyboard focus ring.
- `segmented-surface-family`: shared `surface-muted` track, transparent border, `surface` selected pill, and `text-muted` label roles for `tabs` and `calendar` segmented view toggles.
- `calendar-selection-family`: shared calendar range and selected-day paint uses `primary-soft`, with `primary-soft-hover` for selection feedback.
- `overlay-family`: dialog (light `rgb(0 0 0 / 28%)`, dark `[data-leaf-theme='dark']` `rgb(0 0 0 / 55%)`) and spotlight (light `rgb(0 0 0 / 45%)`, dark `[data-leaf-theme='dark']` `rgb(0 0 0 / 68%)`) overlay roles for `modal` and `drawer`.
- `panel-canvas-family`: muted panel canvas for inset calendar-picker panels.
- `status-ink-family` / `status-label-family`: readable status ink and soft status-label foreground/background roles (all five semantic families use contrast-aware `*-ink`).
- `table-family` + `softened-frame-color`: tinted `subtle-action-background` headers paired with full `--leaf-table-text` (preserving `--leaf-component-table-color` override), `surface-muted` hovered/sorted headers, `border` header splits, softened `70% divider` frames and row dividers, `2%` text row hover & zebra stripes, hover-matched selected rows (unchanged on hover), and `--leaf-color-primary` active sort/resize highlights, while the loading scrim retains the table's surface formula and floating pinned columns cast an inset edge shadow (`--leaf-table-pin-shadow`, light `6%` / dark `55%` black). Table is frameless by default (full cell grid with `bordered`).

Single-consumer paint stays on direct semantic tokens or remains a documented local exception. A family is not introduced for a single consumer.

## Component inventory

| # | Export | Source | Assigned responsibility | Source result |
| ---: | --- | --- | --- | --- |
| 1 | `alert` | `alert` | Status base/ink roles on a softened neutral surface via `subtle-action-background`; `option-hover` for close feedback | Reviewed |
| 2 | `auto-complete` | `autocomplete` | Primary `field` focus; `floating-paint`; shared `choice-option` feedback | Inherited |
| 3 | `avatar` | `avatar` | Direct surface, text, and border roles. Tilted frames sample image pixels with a neutral border fallback. Grouped text fallbacks cycle through `primary-soft` / `primary`, `info` / `warning` / `danger` `*-soft` / `*-ink` pairs, and neutral muted roles for identity, not status; explicit Avatar paint overrides win | Reviewed |
| 4 | `badge` | `badge` | Status base and on-status foreground roles; inside placement has an explicitly fixed white separator ring, independent of theme surface and foreground | Reviewed |
| 5 | `breadcrumb` | `breadcrumb` | Direct text and muted roles | Reviewed |
| 6 | `button` | `button` | Neutral outline surfaces and edges, solid primary and danger fills, muted ghost fill with the body text color | Reviewed + exception |
| 7 | `button-group` | `buttongroup` | Neutral `surface` / `border` / `surface-muted` / `option-hover` outer frame with `text` foreground and `data-selected` neutral fill; `--filled` splits follow `on-color` / neutral dividers | Reviewed + exception |
| 8 | `calendar` | `calendar` | `calendar-selection-family` and `segmented-surface-family`; `divider` hairline grid on `surface`; selected numeral uses `primary`, `on-primary`, and a `primary` boundary; today uses `primary` only; hover / press use the shared choice-option and `option-hover` backgrounds without overriding selected state | Reviewed |
| 9 | `card` | `card` | Borderless `surface` with `resting-surface-shadow` for plain (default) and flat `surface-muted` for muted. `softened-frame-color` tab divider and transparent undivided footer | Reviewed |
| 10 | `cascader` | `cascader` | Primary `field` focus; `floating-paint`; `choice-option` (`primary-soft` selection without trailing checks, immune to hover); controlled structural borders | Inherited |
| 11 | `checkbox` | `checkbox` | `choice` (`border-hover` resting border, `primary` unchecked hover for Checkbox and Radio); checked fill and border use `primary`, and content uses `on-primary` | Reviewed |
| 12 | `collapse` | `collapse` | `control-size`; direct surface, divider, and text roles; `resting-surface-shadow` on bordered panels | Reviewed |
| 13 | `color-picker` | `colorpicker` | Primary `field` focus; shared Input for color text and segmented Tabs for formats; intrinsic hue/alpha/checker/preset paint | Reviewed + exception |
| 14 | `config-provider` | `config-provider` | Contrast-calculation canvas only; no component paint | Exception |
| 15 | `confirm` | `confirm` | Inherits dialog/modal and button actions; danger-soft error detail | Inherited |
| 16 | `data-card` | `datacard` | Static `surface` with `resting-surface-shadow`, `text` for title and value, muted descriptions and extra, solid semantic icon tiles with matching `on-*` foregrounds, primary chart and success / danger changes with a neutral zero state | Reviewed |
| 17 | `date-picker` | `datepicker`, private `timepicker` | Primary `field` focus; info/on-info native selection; `floating-paint`; shared calendar selection and `choice-option` time columns; persistent scrollbar | Reviewed |
| 18 | `date-range-picker` | `daterangepicker`, private `timerangepicker` | Shared DateInput field/selection, calendar range and TimePanel option paint; persistent scrollbar | Reviewed |
| 19 | `divider` | `divider` | Dedicated divider role | Reviewed |
| 20 | `drawer` | `drawer` | `overlay-family`; shared dialog sections; direct panel surface and border | Reviewed |
| 21 | `dropdown` | `dropdown` | `floating-paint`; `choice-option`; `danger-soft-feedback-family` | Reviewed |
| 22 | `file-list` | `filelist` | Borderless files alternate between `surface-muted` and `surface` according to the nearest container; `text-muted` file outlines with format marks using `status-label-family` independently of upload state; `status-ink-family`; `text-action`; local video letterbox | Reviewed + exception |
| 23 | `flex` | `flex` | No color responsibility | No color |
| 24 | `form` | `form` | `danger-soft-feedback-family` for validation feedback | Reviewed |
| 25 | `image` | `image` | Shared `surface` for the overlay and card, `surface-muted` image stage, `text-action` controls and `text` selection outline | Reviewed |
| 26 | `input` | `input` | `field('input')` (shared primary focus default); controlled native reset | Inherited |
| 27 | `input-number` | `inputnumber` | Primary `field` focus; `option-hover` for stepper backgrounds | Reviewed |
| 28 | `input-otp` | `inputotp` | `field-surface` slots, `primary-soft` selected slots, active slot `primary` / validation borders, and shared 2px 10% `field-ring-variables` halo; field/base roles | Reviewed |
| 29 | `link-button` | `linkbutton` | Standalone link roles (`primary` / `primary-hover` / `primary-active`, secondary `text-muted` / `text`) | Reviewed |
| 30 | `loading` | `loading` | Primary/border roles for all 12 animation variants and local translucent surface scrim | Exception |
| 31 | `menu` | `menu` | Shared neutral selection and hover in inline and collapsed menus, danger-soft-feedback-family | Reviewed |
| 32 | `message` | `message` | Status roles; direct surface and elevation roles | Reviewed |
| 33 | `modal` | `modal` | `overlay-family`; shared dialog sections; direct panel surface, `border`, and header (non-mini) / footer `divider` | Reviewed |
| 34 | `notification` | `notification` | Status roles; direct surface and elevation roles | Reviewed |
| 35 | `pagination` | `pagination` | Active page uses neutral `surface-muted` and bold `text` with static `default` hover cursor and disabled click; inactive controls inherit `text` / `outline` neutral roles | Reviewed |
| 36 | `popconfirm` | `popconfirm` | Inherits popover/modal and button action roles | Inherited |
| 37 | `popover` | `popover` | `floating-paint` with divider border | Inherited |
| 38 | `progress` | `progress` | Primary track/fill plus local shimmer effect | Exception |
| 39 | `radio` | `radio` | `choice` (`border-hover` resting border, `primary` unchecked hover for Checkbox and Radio); checked fill and border use `primary`, and content uses `on-primary` | Reviewed |
| 40 | `result` | `result` | Status, surface, and text roles | Reviewed |
| 41 | `scrollbar` | `scrollbar` | `focus-ring`; direct muted/text/surface roles | Reviewed |
| 42 | `select` | `select` | `field('select')` (shared primary focus default); `floating-paint`; `choice-option` (`surface-muted` selection without trailing checks, immune to hover); `section-label` | Inherited |
| 43 | `skeleton` | `skeleton` | Local text-subtle shimmer | Exception |
| 44 | `slider` | `slider` | `accent-halo-family`; fill and thumb use `primary` | Reviewed |
| 45 | `steps` | `steps` | Matching primary labels and segments, neutral vertical connectors, success checks and error states | Reviewed |
| 46 | `switch` | `switch` | `choice`; unchecked `option-hover` track; checked `primary` track and `primary` border; `on-primary` thumb with `primary` spinner | Reviewed |
| 47 | `table` | `table` | `resting-surface-shadow` on the card wrapper; `softened-frame-color` & `table-family`: `subtle-action-background` headers (`--leaf-table-text`), softened `70% divider` frames & rules, `2%` hover & stripes, hover-matched selection (unchanged on hover), `primary` active sort/resize indicators; scrollbar | Reviewed |
| 48 | `tabs` | `tabs` | Primary line selection, indicator and count. Neutral card and segmented surfaces | Reviewed |
| 49 | `tag` | `tag` | `status-label-family`; soft backgrounds and foregrounds come from matching semantic roles (including `primary-ink`); close feedback keeps `currentColor` translucency | Reviewed + exception |
| 50 | `textarea` | `textarea` | `field`; native resize remains component-owned | Inherited |
| 51 | `tooltip` | `tooltip` | Local inverse-content contrast | Exception |
| 52 | `tree` | `tree` | `choice-option` row feedback; `surface-muted` drop-inside and `text` insertion bar; `shadow-md` drag preview | Reviewed |
| 53 | `tree-select` | `treeselect` | Primary `field` focus; `floating-paint`; `choice-option` (`primary-soft` selection without trailing checks, immune to hover; checkboxes retained for `treeCheckable`) | Inherited |
| 54 | `upload` | `upload` | `field-surface` triggers, neutral `border-hover` / `surface-muted` hover and dragover feedback; `focus-ring` | Reviewed |
| 55 | `virtual-list` | `virtuallist` | `focus-ring`; direct surface/text roles | Reviewed |

## Numeric scale and role boundary

`color-scale.ts` provides the shared neutral nine-step OKLCH generator and `color-shades.ts` provides the seven light/dark semantic shade names as JS foundation utilities. Global stylesheet output emits only purpose roles that have active built-in consumers:

- Semantic soft surfaces map from the JS shade layer to `*-soft`, hover states use `*-soft-hover`, applicable borders use `*-border` (`primary`, `danger`, `warning`), readable text uses `*-ink` for all five families, and solid fills use `on-*`.
- `primary-hover`, `primary-active`, `primary-link-hover`, `primary-link-active`, `danger-hover`, `danger-active`, `danger-link-hover`, and `danger-link-active` are the active interactive roles; zero-consumer CSS outputs (`neutral-100..900`, `*-light-N`/`-dark-N`, `*-soft-active`, `success/info-border`, `primary-indicator`, `primary-focus`, `primary-fill-border`, `primary-ink-hover`, `primary-ink-active`, and unused `primary-alpha-*` recipes) are pruned.
- Neutral `text`, `text-muted`, `text-subtle`, `surface`, `surface-muted`, `surface-raised`, `border`, `border-hover`, `divider`, and `option-hover` are emitted from the neutral OKLCH scale.
- Checkbox and Radio checked fills, borders, and marks use the active `primary` and `on-primary` (both inverting automatically when `primaryColor: 'neutral'` is active in dark mode). Switch follows the same `primary` track/border and `on-primary` thumb split and keeps its spinner on `primary`.
- Calendar selected numerals and DatePicker selected days pair `primary` paint and borders with `on-primary` content without changing geometry.
- Steps uses `primary` for completed and current horizontal titles and segments, `danger` for failed steps and `border` between vertical nodes. Completion checks pair `success` with `on-success`.
- Tag's custom-color TS path also resolves shared roles (consuming the base seed color for custom-color foreground `--leaf-tag-ink`). Historical local hook names such as `--leaf-tag-color-surface-8` remain compatibility plumbing, but their values map to the modern soft role rather than creating another percentage recipe.

Only five consumed optical percentage recipes remain generated in `src/color-recipes.ts` (`primary-alpha-20`, `surface-alpha-55`, `surface-alpha-90`, `text-subtle-alpha-9`, `warning-alpha-16`). Unused historical percentage outputs and zero-consumer halo aliases are removed; new component or shared-family consumption is rejected. The static checker records exact current usage in `styles/_mixins.scss` and component exceptions; `styles/_palette.scss` and `color-scale.ts` are definition sources and are not counted as component debt. Fixed shadow paint in `styles/tokens.scss` has an exact reviewed optical exception budget.

The remaining numeric-token usages are deliberately transparent or appearance-specific:

- `Slider` keyboard focus halo keeps `primary-alpha-20`.
- `Overlay` dialog scrim uses `rgb(0 0 0 / 28%)` in light mode and `rgb(0 0 0 / 55%)` under `[data-leaf-theme='dark']` (without depending on `light-dark()`), `spotlight` keeps `rgb(0 0 0 / 45%)`, while Table's loading overlay retains optional `surface-alpha-80` compatibility with a local formula.
- Typography's inline warning mark retains `warning-alpha-16` because it highlights document content; it is not a status-label surface.
- Loading, QRCode, and Skeleton retain their own translucent scrim and shimmer formulas.

Table stripes and hover/selected rows (`2% --leaf-table-text`, with selected rows unchanged on hover), softened `70% divider` borders, and loading scrim follow the table's own `surface` and theme tokens so component overrides remain isolated.

## Explicit local exceptions

These roles stay with their component because the visual responsibility is not a general semantic color family:

- Menu uses the same neutral selection in inline and floating navigation, with CSS selection overrides.
- `ColorPicker` keeps hue, alpha, checkerboard, preset, and contrast-outline paint. Its value field delegates geometry, validation and focus paint to the shared Input control.
- The `FileList` video letterbox keeps its media-owned background.
- `Loading` keeps its surface scrim, and `Progress` and `Skeleton` keep their local shimmer/effect paint.
- `Tooltip` keeps inverse-content contrast.
- `ButtonGroup`'s `--filled` split divider remains a local on-color separator role.
- `Tag`'s close feedback stays `color-mix(currentColor 10%, transparent)` so it follows the actual solid/soft label foreground and does not reduce contrast over a pale hover fill.

## Verification boundary and commands

Source coverage of 57 exports is not a claim that 57 components received visual acceptance. The current workflow uses static / unit checks and user inspection, without a permanent browser suite; see [quality rules](QUALITY.md#当前验收规则).

Run the static and package checks from the repository root:

```powershell
pnpm check:colors
pnpm test:colors
pnpm --filter @ifhover/leaf-ui typecheck
pnpm --filter @ifhover/leaf-ui test
pnpm --filter @ifhover/leaf-ui build
```

Use a real browser only to diagnose a specific reported rendering issue or when explicitly requested. Do not restore the removed browser suite or infer visual acceptance from static checks.

Record the revision, command, environment, and actual result with the change set. This document describes source responsibility and does not carry a fabricated pass result for those commands.
