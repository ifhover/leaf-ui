# Leaf UI color contract audit

> This file records migration debt, reviewed component-specific recipes, and structural contracts. Zero debt is not a claim that all colors were merged or every possible custom theme meets accessibility requirements. See COLOR-MIGRATION.md for component coverage and QUALITY.md for browser evidence.

Snapshot: 0.9.0 development sources, generated from a static source scan. The checker compares normalized expressions and occurrence counts, not line numbers.

## Scope

- Scanned: `packages/react/src/**/*.scss|ts|tsx`.
- Excluded from consumption/debt: generated `styles/_palette.scss`, `*.test.*`, `*.spec.*`, fixtures, and declaration files.
- Not counted as reuse: `color-shades.ts`, `color-scale.ts`, `colors.ts`, `color-recipes.ts`, `tailwind-tokens.ts`, `styles/tokens.scss`, and `styles/_palette.scss`.
- Shared `styles/_mixins.scss` formulas, fixed colors, legacy numeric-token usages and color-scale step selections have a separate reviewed registry, not component debt. Semantic shade usage is only allowed in shared generation sources; neutral `100`-`900` usage remains reviewed through the baseline.
- `styles/tokens.scss` does not count as reuse, but its fixed optical colors and formulas require exact reviewed exception budgets.
- Static limits: this is a declaration/expression scanner, not a CSS cascade engine. Dynamic SCSS interpolation, portal overrides, inline styles supplied by applications, and computed values are outside its proof.

## Current totals

| Metric | Expressions | Occurrences |
| --- | ---: | ---: |
| Hardcoded color debt | 0 | 0 |
| Component color-mix debt | 0 | 0 |
| Numeric derived-token debt | 0 | 0 |
| Color-scale step debt | 0 | 0 |
| Field-family border debt | 0 | 0 |
| Legal hardcoded-color exceptions | 40 | 54 |
| Legal color-mix exceptions | 11 | 11 |
| Reviewed derived-token exceptions | 2 | 2 |
| Reviewed color-scale step exceptions | 0 | 0 |
| Reviewed field-structure exceptions | 16 | 24 |

Registered undefined-token risk occurrences: 0.

Global color tokens: 51. Color recipes: 5. Field-family consumers: 9.

Definition source counts (a token may have multiple sources): override 27, palette 50, recipe 5.

## Migration accounting

The starting register contained 184 debt occurrences. 108 existing occurrences were retained after responsibility-specific review and moved to exact local exception budgets. Other retired component allowances were removed or replaced by shared recipes. These are occurrence classifications, not a claim that this many global colors were deleted. Semantic families expose seven named sRGB shades, neutral retains its 100-900 lightness scale, and unused historical percentage outputs are retired in 0.9.0 as recorded in COLOR-MIGRATION.md.

## Global token review

The baseline includes the union of palette output, recipe keys, literal derived outputs from `colors.ts`, token aliases, theme override mappings, and any other global definitions. New or removed global `--leaf-color-*` tokens fail until an explicit review entry is added. `_palette.scss` is an output inventory only and is never counted as a consumer.

Optional override tokens and unknown fallback names remain visible in the audit. They are not treated as normal component reuse.

## Field-family contract

- `autocomplete/autocomplete.scss`: 1 controlled border expression
- `cascader/cascader.scss`: 2 controlled border expressions
- `colorpicker/colorpicker.scss`: 3 controlled border expressions
- `datepicker/datepicker.scss`: 3 controlled border expressions
- `input/input.scss`: 1 controlled border expression
- `inputnumber/inputnumber.scss`: 4 controlled border expressions
- `select/select.scss`: 1 controlled border expression
- `textarea/textarea.scss`: 0 controlled border expressions
- `treeselect/treeselect.scss`: 1 controlled border expression

All field shells must use the shared primary focus default via `mixins.field(component)` and must not redefine `--leaf-field-color` or `--leaf-field-rest-border`. The shared expression registry prevents unreviewed formula growth but does not prove internal state precedence; changes there require the documented browser comparison. Inner native-control resets, structural dividers and popup-only paint are separately reviewed exceptions, not duplicated field-shell recipes.

## Undefined or optional tokens

### Override-only global tokens

- `--leaf-color-focus`: 1 component files, 0 shared/infrastructure files, 1 occurrences.

### Registered undefined risks

- None.

### Optional-only consumers with fallback

- `calendar/calendar.scss`: `var(--leaf-color-focus, ...)`

### Unknown consumers with fallback

- `styles/_mixins.scss`: `var(--leaf-color-surface-alpha-80, ...)` (fallback present; no registered definition).

## Generated token consumption

Counts are direct static `var(--leaf-color-*)` consumers. Generated definitions, token aliases, tests, fixtures, and documentation do not count as reuse. A shared recipe counts as one shared file, not as proof that every component using that recipe paints the token.

| Token | Component files | Shared/infrastructure files | Occurrences |
| --- | ---: | ---: | ---: |
| `--leaf-color-border` | 23 | 2 | 55 |
| `--leaf-color-border-hover` | 6 | 1 | 10 |
| `--leaf-color-danger` | 7 | 1 | 9 |
| `--leaf-color-danger-active` | 1 | 0 | 1 |
| `--leaf-color-danger-border` | 1 | 1 | 4 |
| `--leaf-color-danger-hover` | 1 | 0 | 1 |
| `--leaf-color-danger-ink` | 8 | 1 | 13 |
| `--leaf-color-danger-soft` | 1 | 1 | 3 |
| `--leaf-color-danger-soft-hover` | 0 | 1 | 1 |
| `--leaf-color-divider` | 16 | 5 | 31 |
| `--leaf-color-info` | 2 | 0 | 2 |
| `--leaf-color-info-ink` | 0 | 1 | 1 |
| `--leaf-color-info-soft` | 0 | 1 | 1 |
| `--leaf-color-info-soft-hover` | 0 | 0 | 0 |
| `--leaf-color-neutral` | 1 | 0 | 1 |
| `--leaf-color-on-danger` | 3 | 1 | 4 |
| `--leaf-color-on-info` | 2 | 1 | 3 |
| `--leaf-color-on-primary` | 10 | 1 | 14 |
| `--leaf-color-on-success` | 1 | 1 | 2 |
| `--leaf-color-on-warning` | 1 | 1 | 2 |
| `--leaf-color-option-hover` | 10 | 3 | 23 |
| `--leaf-color-primary` | 20 | 3 | 60 |
| `--leaf-color-primary-active` | 4 | 0 | 6 |
| `--leaf-color-primary-alpha-20` | 0 | 1 | 1 |
| `--leaf-color-primary-border` | 1 | 0 | 1 |
| `--leaf-color-primary-hover` | 3 | 1 | 5 |
| `--leaf-color-primary-ink` | 2 | 1 | 3 |
| `--leaf-color-primary-link-active` | 2 | 0 | 2 |
| `--leaf-color-primary-link-hover` | 2 | 0 | 2 |
| `--leaf-color-primary-soft` | 4 | 1 | 8 |
| `--leaf-color-primary-soft-hover` | 2 | 1 | 4 |
| `--leaf-color-success` | 2 | 0 | 4 |
| `--leaf-color-success-ink` | 0 | 1 | 1 |
| `--leaf-color-success-soft` | 0 | 1 | 1 |
| `--leaf-color-success-soft-hover` | 0 | 0 | 0 |
| `--leaf-color-surface` | 27 | 4 | 49 |
| `--leaf-color-surface-alpha-55` | 1 | 0 | 1 |
| `--leaf-color-surface-alpha-90` | 0 | 0 | 0 |
| `--leaf-color-surface-muted` | 20 | 4 | 42 |
| `--leaf-color-surface-raised` | 4 | 2 | 6 |
| `--leaf-color-text` | 42 | 3 | 98 |
| `--leaf-color-text-muted` | 40 | 6 | 101 |
| `--leaf-color-text-subtle` | 12 | 1 | 17 |
| `--leaf-color-text-subtle-alpha-9` | 1 | 0 | 1 |
| `--leaf-color-warning` | 3 | 1 | 5 |
| `--leaf-color-warning-alpha-16` | 0 | 0 | 0 |
| `--leaf-color-warning-border` | 0 | 1 | 1 |
| `--leaf-color-warning-ink` | 1 | 1 | 2 |
| `--leaf-color-warning-soft` | 1 | 1 | 2 |
| `--leaf-color-warning-soft-hover` | 0 | 0 | 0 |

### Tokens with zero direct component consumers

- `--leaf-color-danger-soft-hover`
- `--leaf-color-info-ink`
- `--leaf-color-info-soft`
- `--leaf-color-info-soft-hover`
- `--leaf-color-primary-alpha-20`
- `--leaf-color-success-ink`
- `--leaf-color-success-soft`
- `--leaf-color-success-soft-hover`
- `--leaf-color-surface-alpha-90`
- `--leaf-color-warning-alpha-16`
- `--leaf-color-warning-border`
- `--leaf-color-warning-soft-hover`

## Existing debt detail

- None.

## Reviewed exceptions

These entries are controlled exceptions, not compliance claims. Their exact expression and count are part of the baseline.

### `alert/alert.scss`
- mixFormulas: `color-mix(in srgb,var(--leaf-feedback-soft)50%,var(--leaf-color-surface))` x1 - Alert softens each semantic soft background toward the active surface instead of emitting new per-status lighter background tokens.
- mixFormulas: `color-mix(in srgb,var(--leaf-feedback-color)25%,var(--leaf-color-border))` x1 - Alert tints its neutral border with each semantic feedback color without reintroducing global success-border or info-border tokens.

### `autocomplete/autocomplete.scss`
- fieldFamilyBorders: `border:0` x1 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `button/button.scss`
- mixFormulas: `color-mix(in srgb,var(--leaf-color-primary-soft-hover)25%,var(--leaf-button-base-background))` x1 - Subtle ghost hover relative to the actual resting fill.
- mixFormulas: `color-mix(in srgb,var(--leaf-color-primary-soft-hover)50%,var(--leaf-button-base-background))` x1 - Ghost press stays halfway to the stronger soft hover surface.
- mixFormulas: `color-mix(in srgb,var(--leaf-color-text)12%,var(--leaf-color-border-hover))` x1 - The pressed outline deepens the neutral hover edge.
- mixFormulas: `color-mix(in srgb,var(--leaf-color-text)3%,var(--leaf-button-base-background))` x1 - Outline hover adapts to both light and dark resting fills.
- mixFormulas: `color-mix(in srgb,var(--leaf-color-text)7%,var(--leaf-button-base-background))` x1 - Outline press increases neutral feedback without adding a brand accent.

### `buttongroup/buttongroup.scss`
- mixFormulas: `color-mix(in srgb,var(--leaf-button-on-color)32%,transparent)` x1 - Solid and danger split-action separators follow their own on-fill foreground; not an ordinary border or standalone action color.

### `cascader/cascader.scss`
- fieldFamilyBorders: `border-inline-start:1px solid var(--leaf-color-divider)` x1 - Internal column separator inside the portaled popup consuming the shared divider role; not an independently chosen outer field border.
- fieldFamilyBorders: `border:0` x1 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `colorpicker/colorpicker.scss`
- hardcodedColors: `#000` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#00f` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#0f0` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#0ff` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#ddd` x2 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#f00` x2 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#f0f` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#ff0` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `#fff` x6 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `rgb(0 0 0/25%)` x4 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `rgb(0 0 0/8%)` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- hardcodedColors: `rgb(255 255 255/18%)` x1 - ColorPicker spectrum, alpha checkerboard, hue ramp, and swatch contrast require fixed visual colors.
- fieldFamilyBorders: `border:0` x1 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.
- fieldFamilyBorders: `border:2px solid #fff` x3 - ColorPicker format-switch frame, spectrum thumb or swatch contrast border, not the outer field shell.
- fieldFamilyBorders: `border:2px solid var(--leaf-color-surface)` x1 - ColorPicker format-switch frame, spectrum thumb or swatch contrast border, not the outer field shell.

### `colorpicker/colorpicker.tsx`
- hardcodedColors: `#000` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#13a8a8` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#1677ff` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#203329` x2 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#7654c6` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#ef5350` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#f49b23` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#ffc53d` x1 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.
- hardcodedColors: `#fff` x2 - ColorPicker preset palette and contrast-safe swatch labels are component content, not semantic theme defaults.

### `config-provider/helpers.ts`
- hardcodedColors: `#ffffff` x1 - Contrast helper uses white as a calculation canvas, not component paint.

### `datepicker/datepicker.scss`
- fieldFamilyBorders: `border-color:var(--leaf-color-border)` x1 - Calendar day geometry/disabled day boundary or inner action reset; not the outer date field.
- fieldFamilyBorders: `border:0` x2 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.
- fieldFamilyBorders: `border:1px solid transparent` x1 - Calendar day geometry/disabled day boundary or inner action reset; not the outer date field.

### `filelist/filelist.scss`
- hardcodedColors: `#111` x1 - Fixed letterboxing belongs to the video content, not the regional theme surface.

### `image/image.scss`
- hardcodedColors: `#fff` x1 - Self-contained photographic preview keeps fixed white foreground independently of application appearance.
- hardcodedColors: `#0008` x1 - Photographic preview shares one translucent black backdrop and resting control fill.
- hardcodedColors: `#000c` x1 - Photographic preview uses a darker media-owned hover and zoom-tooltip fill.
- hardcodedColors: `#0003` x1 - The thumbnail strip uses a separate translucent photographic overlay.

### `input/input.scss`
- fieldFamilyBorders: `border:0` x3 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `inputnumber/inputnumber.scss`
- fieldFamilyBorders: `border-inline-start-color:var(--leaf-field-color-border-30)` x1 - Internal column/control separator using the existing border or shared field state role; not an independently chosen outer field border.
- fieldFamilyBorders: `border-inline-start:1px solid var(--leaf-color-border)` x1 - Internal column/control separator using the existing border or shared field state role; not an independently chosen outer field border.
- fieldFamilyBorders: `border-top:1px solid var(--leaf-color-border)` x1 - Internal column/control separator using the existing border or shared field state role; not an independently chosen outer field border.
- fieldFamilyBorders: `border:0` x2 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `loading/loading.scss`
- derivedTokenUsages: `var(--leaf-color-surface-alpha-55)` x1 - A busy overlay allows the obscured content to remain visible; not an opaque surface or interactive option.

### `progress/progress.scss`
- hardcodedColors: `rgb(255 255 255/0.35)` x1 - The moving light band is a shine effect over the progress fill, not a foreground/background role.

### `rate/rate.scss`
- hardcodedColors: `#ffc53d` x1 - Rating gold is an independent rating semantic, not warning feedback.

### `rate/rate.tsx`
- hardcodedColors: `#ef5350` x1 - Public colorByValue default belongs to the rating scale, not danger status feedback.
- hardcodedColors: `#f49b23` x1 - Public colorByValue default belongs to the rating scale, not warning status feedback.
- hardcodedColors: `#ffc53d` x1 - Public colorByValue gold is the same documented rating default, not a theme status alias.

### `select/select.scss`
- fieldFamilyBorders: `border:0` x2 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `skeleton/skeleton.scss`
- derivedTokenUsages: `var(--leaf-color-text-subtle-alpha-9)` x1 - A moving skeleton highlight is an optical loading effect, not a readable text tier.

### `steps/steps.scss`
- mixFormulas: `color-mix(in srgb,var(--leaf-color-danger)70%,var(--leaf-color-warning))` x1 - The orange-red completion accent follows the regional warm palette.
- mixFormulas: `color-mix(in srgb,var(--leaf-steps-finish-color)12%,var(--leaf-color-surface))` x1 - Completed nodes keep the check mark stronger than their tinted surface.
- mixFormulas: `color-mix(in srgb,var(--leaf-steps-finish-color)45%,var(--leaf-color-border))` x1 - Completed connectors carry less emphasis than their nodes.

### `styles/tokens.scss`
- hardcodedColors: `rgb(0 0 0/0.02)` x1 - Shared control resting bottom shadow (Ant Design button elevation); not a semantic fill or text color. Exact expressions and counts remain guarded.
- hardcodedColors: `rgb(0 0 0/0.04)` x2 - Shared optical shadow opacity; not a semantic fill or text color. Exact expressions and counts remain guarded.
- hardcodedColors: `rgb(0 0 0/0.05)` x1 - Shared optical shadow opacity; not a semantic fill or text color. Exact expressions and counts remain guarded.
- hardcodedColors: `rgb(0 0 0/0.06)` x2 - Shared optical shadow opacity; not a semantic fill or text color. Exact expressions and counts remain guarded.
- hardcodedColors: `rgb(0 0 0/0.07)` x1 - Shared optical shadow opacity; not a semantic fill or text color. Exact expressions and counts remain guarded.
- hardcodedColors: `rgb(0 0 0/0.1)` x1 - Shared optical shadow opacity; not a semantic fill or text color. Exact expressions and counts remain guarded.

### `theme.ts`
- hardcodedColors: `rgb(0 0 0/${theme.elevation === 'soft' ? '.08':'.16'})` x1 - Infrastructure generates the existing soft/strong elevation shadow inputs; this is not per-component paint.

### `treeselect/treeselect.scss`
- fieldFamilyBorders: `border:0` x2 - Native inner control/action border reset or moving-highlight transparency; the outer field is painted by the shared field recipe.

### `upload/upload.scss`
- hardcodedColors: `#fff` x1 - 头像照片上的深色媒体遮罩固定使用白字，与区域主题和品牌前景色独立；遮罩背景复用 spotlight 家族，强制颜色模式使用系统前景。

## Ongoing controls

1. Fields: outer shells select shared field/validation recipes; ColorPicker reuses Input for its value field. Native border resets, internal dividers and swatch outlines have separate drawing responsibilities. All field shells inherit primary focus from the shared field default. Explicit neutral focus is reserved for reviewed exceptions.
2. Options and surfaces: ordinary feedback uses semantic roles; branded selection, danger feedback, inset canvases, segmented surfaces, calendar selection and halos select reviewed families. A new component may not copy an existing component-specific exception.
3. Reviewed local recipes: rating colors, media canvases, control mechanics, masking strengths and optical effects retain distinct responsibilities. Their expressions/counts are frozen with reasons below rather than counted as completed migrations or freely reusable defaults.
4. Solid fills: checked controls, selected calendar days and finished Steps pair base-tone fills with matching `on-*` content and `primary` borders rather than darkened `primary-indicator` or `primary-fill-border` roles.
5. Optional/compatibility inputs: `primarySoftColor` overrides the always-present generated `primary-soft` role. The historical `surface-alpha-80` CSS override remains supported with a table-surface fallback; its unknown-name warning is intentional until compatibility cleanup is separately reviewed.
6. Color-scale boundaries: `color-shades.ts`, `color-scale.ts` and generated `_palette.scss` define reusable shades for the five semantic families plus neutral 100-900 steps. Component and shared-family source may not choose those shades directly; it must consume purpose roles. Legacy transparency effects stay in the exact reviewed exception budgets.
7. Generated token cleanup: review zero-consumer tokens only after removing all consumers; removal is a separate reviewed recipe/palette change.

## Not completed

- No visual or browser acceptance was performed by this checker.
- No attempt was made to prove full CSS cascade, Shadow DOM, portal, inline-style, or dynamic interpolation behavior.
- Existing debt is not migrated by this audit. Exceptions are allowed cases, not compliant replacements for new component defaults.
- `_mixins.scss` state behavior and computed field focus, validation, disabled, and custom-theme paint remain browser-test responsibilities.
