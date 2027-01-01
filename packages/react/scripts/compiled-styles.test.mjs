import assert from 'node:assert/strict';
import path from 'node:path';
import test from 'node:test';
import { JSDOM } from 'jsdom';
import * as sass from 'sass-embedded';
import { compiledStyles, styleDeclarations } from './compiled-styles.mjs';

test('style contracts ignore formatting, declaration order and selector grouping', () => {
  const first = styleDeclarations(
    '.sample { color: var(--ink, var(--fallback)); background: var(--surface); }',
  );
  const second = styleDeclarations(
    '.other, .sample { background: var( --surface ); color: var(--ink,var(--fallback)); }',
  );
  assert.deepEqual(first('.sample'), second('.sample'));
});

test('style contracts retain changed values and later declarations and reject missing selectors', () => {
  const rule = styleDeclarations(
    '.sample { color: red; } .sample { color: blue; } :is(.a,.b) { color: green; }',
  );
  assert.equal(rule('.sample').color, 'blue');
  assert.equal(rule(':is(.a,.b)').color, 'green');
  assert.throws(() => rule('.missing'), /missing compiled rule/u);
});

test('style contracts unwrap rules inside named @layer blocks', () => {
  const rule = styleDeclarations('@layer leaf-ui { .sample { color: red; width: 240px; } }');
  assert.equal(rule('.sample').color, 'red');
  assert.equal(rule('.sample').width, '240px');
});

test('floating arrows swap dimensions on left/right sides and stay visible outside scrollbars', async () => {
  for (const [file, prefix, size, borderWidth] of [
    ['tooltip/tooltip.scss', '.leaf-tooltip', '8px', '0px'],
    ['popover/popover.scss', '.leaf-popover', '10px', 'var(--leaf-surface-border,1px)'],
  ]) {
    const styles = await compiledStyles(file);
    assert.equal(styles(`${prefix}.leaf-floating.leaf-scrollbar`).overflow, 'visible');
    const root = styles(prefix);
    assert.equal(root['--leaf-floating-arrow-size'], size);
    assert.equal(root['--leaf-floating-arrow-border-width'], borderWidth);
    const base = styles(`${prefix}::before`);
    assert.equal(base.width, 'var(--leaf-floating-arrow-size)');
    assert.equal(base.height, 'var(--leaf-floating-arrow-size)');
    const top = styles(`${prefix}[data-side=top]::before`);
    assert.equal(top.bottom, '0px');
    assert.equal(top.left, 'var(--leaf-floating-arrow-x,50%)');
    const bottom = styles(`${prefix}[data-side=bottom]::before`);
    assert.equal(bottom.top, '0px');
    assert.equal(bottom.left, 'var(--leaf-floating-arrow-x,50%)');
    const left = styles(`${prefix}[data-side=left]::before`);
    assert.equal(left.right, '0px');
    assert.equal(left.top, 'var(--leaf-floating-arrow-y,50%)');
    const right = styles(`${prefix}[data-side=right]::before`);
    assert.equal(right.left, '0px');
    assert.equal(right.top, 'var(--leaf-floating-arrow-y,50%)');
  }
});

test('button styles shrink padding only on the icon side with rtl mirroring and override priority', async () => {
  const styles = await compiledStyles('button/button.scss');
  const base = styles('.leaf-button');
  assert.equal(base['--leaf-button-padding-x'], '11px');
  assert.equal(base['--leaf-button-icon-padding-x'], '7px');
  assert.equal(base['--leaf-button-icon-size'], '16px');
  assert.equal(base['--leaf-button-gap'], '6px');
  assert.equal(base['--leaf-button-padding-inline-start'], 'var(--leaf-button-padding-x)');
  assert.equal(base['--leaf-button-padding-inline-end'], 'var(--leaf-button-padding-x)');
  assert.equal(
    base.padding,
    'var(--leaf-component-button-padding,0 var(--leaf-button-padding-inline-end)0 var(--leaf-button-padding-inline-start))',
  );
  const xs = styles('.leaf-button--xs');
  assert.equal(xs['--leaf-button-padding-x'], '9px');
  assert.equal(xs['--leaf-button-icon-padding-x'], '7px');
  assert.equal(xs['--leaf-button-icon-size'], '12px');
  assert.equal(xs['--leaf-button-gap'], '4px');
  assert.equal(xs['--leaf-current-radius'], 'var(--leaf-radius-sm)');
  assert.equal(styles('.leaf-button--icon-xs').padding, '0px');
  const small = styles('.leaf-button--sm');
  assert.equal(small['--leaf-button-padding-x'], '9px');
  assert.equal(small['--leaf-button-icon-padding-x'], '7px');
  assert.equal(small['--leaf-button-icon-size'], '14px');
  assert.equal(small['--leaf-button-gap'], '4px');
  assert.equal(
    styles('.leaf-button:where(:dir(rtl))').padding,
    'var(--leaf-component-button-padding,0 var(--leaf-button-padding-inline-start)0 var(--leaf-button-padding-inline-end))',
  );

  const startRule = styles(
    '.leaf-button:is(:has([data-icon=inline-start]),\n' +
      '  :not([data-loading-mode=inline]):not([data-leading-text]):has(> svg:not(.leaf-button__spinner):not([data-icon]):first-child,\n' +
      '  > .leaf-button__content > svg:not([data-icon]):first-child))',
  );
  assert.equal(
    startRule['--leaf-button-padding-inline-start'],
    'var(--leaf-button-icon-padding-x)',
  );
  assert.equal(startRule['--leaf-button-padding-inline-end'], undefined);

  const endRule = styles(
    '.leaf-button:is(:not([data-loading-mode=inline]):has([data-icon=inline-end]),\n' +
      '  :has(> :not(svg):not(.leaf-button__content)[data-icon=inline-end],\n' +
      '  > :not(svg) [data-icon=inline-end]:not(svg)),\n' +
      '  :not([data-loading-mode=inline]):not([data-trailing-text]):has(> svg:not(.leaf-button__spinner):not([data-icon]):last-child,\n' +
      '  > .leaf-button__content > svg:not([data-icon]):last-child))',
  );
  assert.equal(endRule['--leaf-button-padding-inline-end'], 'var(--leaf-button-icon-padding-x)');
  assert.equal(endRule['--leaf-button-padding-inline-start'], undefined);

  assert.equal(styles('.leaf-button__content')['pointer-events'], 'none');
  assert.equal(
    styles('.leaf-button[data-loading][data-loading-mode=overlay] > .leaf-button__content').opacity,
    '0',
  );
  const spinnerOverlay = styles('.leaf-button__spinner-overlay');
  assert.equal(spinnerOverlay.position, 'absolute');
  assert.equal(spinnerOverlay.inset, '0px');

  assert.throws(() => styles('.leaf-button--link'), /missing compiled rule \.leaf-button--link/);
  assert.equal(styles('.leaf-button--icon').padding, '0px');

  const linkStyles = await compiledStyles('linkbutton/linkbutton.scss');
  assert.equal(linkStyles('.leaf-link-button').padding, '0px');
  assert.equal(linkStyles('.leaf-link-button')['--leaf-link-button-icon-size'], '16px');
  assert.equal(linkStyles('.leaf-link-button--sm')['--leaf-link-button-icon-size'], '14px');
  assert.equal(linkStyles('.leaf-link-button--xs')['--leaf-link-button-icon-size'], '12px');
  assert.throws(
    () => linkStyles('.leaf-link-button--lg'),
    /missing compiled rule \.leaf-link-button--lg/,
  );
});

test('attached button group carries outer frame, selection states and filled split dividers without leaf-split-button', async () => {
  const buttonStyles = await compiledStyles('button/button.scss');
  assert.throws(
    () => buttonStyles('.leaf-split-button'),
    /missing compiled rule \.leaf-split-button/,
  );
  assert.throws(
    () => buttonStyles('.leaf-button-group--attached'),
    /missing compiled rule \.leaf-button-group--attached/,
  );

  const styles = await compiledStyles('buttongroup/buttongroup.scss');
  const xsGroup = styles('.leaf-button-group--xs');
  assert.equal(xsGroup['--leaf-button-group-item-padding-x'], '10px');
  assert.equal(xsGroup['--leaf-button-group-item-gap'], '4px');
  assert.equal(xsGroup['--leaf-button-group-item-icon-size'], '12px');
  assert.throws(
    () => styles('.leaf-button-group--lg'),
    /missing compiled rule \.leaf-button-group--lg/,
  );
  assert.throws(
    () => styles('.leaf-button-group__item--lg'),
    /missing compiled rule \.leaf-button-group__item--lg/,
  );
  const attachedFrame = styles('.leaf-button-group--attached:not(.leaf-button-group--filled)');
  assert.equal(attachedFrame.isolation, 'isolate');
  assert.equal(attachedFrame.gap, '0px');
  assert.equal(attachedFrame.overflow, 'hidden');
  assert.equal(
    attachedFrame['border-radius'],
    'var(--leaf-component-button-group-radius,var(--leaf-current-radius))',
  );
  assert.equal(
    attachedFrame.background,
    'var(--leaf-component-button-group-background,var(--leaf-color-surface))',
  );

  const attachedOutline = styles(
    '.leaf-button-group--attached:not(.leaf-button-group--filled) > .leaf-button--outline',
  );
  assert.equal(attachedOutline['box-shadow'], 'none');
  assert.equal(attachedOutline['border-radius'], '0px');
  assert.equal(attachedOutline['min-height'], 'var(--leaf-button-group-item-height)');

  const selectedItem = styles('.leaf-button-group__item[data-selected]');
  assert.equal(
    selectedItem.background,
    'var(--leaf-component-button-group-item-selected-background,var(--leaf-color-surface-muted))',
  );

  const attachedDivider = styles(
    '.leaf-button-group--attached:not(.leaf-button-group--filled) > :is(.leaf-button-group__item, .leaf-button) + :is(.leaf-button-group__item, .leaf-button)',
  );
  assert.equal(
    attachedDivider['border-inline-start'],
    'var(--leaf-button-group-border-width)solid var(--leaf-button-group-divider-color)',
  );

  const filled = styles('.leaf-button-group--attached.leaf-button-group--filled');
  assert.equal(filled.isolation, 'isolate');
  assert.equal(filled.gap, '0px');

  const filledDivider = styles(
    '.leaf-button-group--attached.leaf-button-group--filled > :is(.leaf-button-group__item, .leaf-button) + .leaf-button:not(.leaf-button--outline)::before',
  );
  assert.equal(filledDivider.width, '1px');
  assert.equal(filledDivider['inset-block'], 'calc(-1 * var(--leaf-button-border-width))');
  assert.match(
    styles(
      '.leaf-button-group--attached.leaf-button-group--filled > :is(.leaf-button-group__item, .leaf-button) + .leaf-button:not(.leaf-button--outline):is(.leaf-button--solid, .leaf-button--danger, .leaf-button--ghost)::before',
    ).background,
    /var\(--leaf-button-on-color\)/,
  );
  assert.equal(
    filledDivider.background,
    'var(--leaf-component-button-border-color,var(--leaf-frame-border-color,var(--leaf-color-border)))',
  );
});

test('input hover shares the regional color transition with actions and OTP cells', async () => {
  const tokens = await compiledStyles('styles/tokens.scss');
  const region = tokens('[data-leaf-scope]');
  assert.equal(region['--leaf-field-transition'], 'var(--leaf-action-transition)');
  assert.equal(region['--leaf-motion-color'], 'var(--leaf-motion-duration)');
  for (const property of ['background-color', 'border-color', 'color', 'box-shadow', 'opacity']) {
    assert.ok(
      region['--leaf-action-transition']
        .split(',')
        .includes(`${property} var(--leaf-motion-color)var(--leaf-motion-easing)`),
    );
  }
  const input = await compiledStyles('input/input.scss');
  assert.equal(input('.leaf-input').transition, 'var(--leaf-field-transition)');
  const otp = await compiledStyles('inputotp/inputotp.scss');
  assert.equal(otp('.leaf-input-otp__slot').transition, 'var(--leaf-field-transition)');
});

test('select and dropdown popups reduce outer padding while dropdown tightens row height, group padding and submenu arrow gap', async () => {
  const select = await compiledStyles('select/select.scss');
  assert.equal(
    select('.leaf-floating.leaf-select__panel')['--leaf-surface-padding'],
    'var(--leaf-component-floating-padding,4px)',
  );
  assert.equal(select('.leaf-select__group').padding, '6px 10px 2px');
  assert.equal(
    select('.leaf-select__panel .leaf-floating__option')['min-height'],
    'var(--leaf-select-option-height,var(--leaf-density-option-height))',
  );

  const dropdown = await compiledStyles('dropdown/dropdown.scss');
  assert.equal(
    dropdown('.leaf-dropdown')['--leaf-surface-padding'],
    'var(--leaf-component-dropdown-padding,var(--leaf-component-floating-padding,4px))',
  );
  assert.equal(
    dropdown('.leaf-dropdown--sm > .leaf-floating__viewport')['--leaf-dropdown-option-height'],
    'var(--leaf-component-dropdown-height-sm,var(--leaf-control-height-sm))',
  );
  assert.equal(
    dropdown('.leaf-dropdown--md > .leaf-floating__viewport')['--leaf-dropdown-option-height'],
    'var(--leaf-component-dropdown-height,max(24px,var(--leaf-control-height)- 2px))',
  );
  assert.equal(
    dropdown('.leaf-dropdown--lg > .leaf-floating__viewport')['--leaf-dropdown-option-height'],
    'var(--leaf-component-dropdown-height-lg,max(28px,var(--leaf-control-height-lg)- 4px))',
  );
  const option = dropdown('.leaf-dropdown:not(.leaf-menu__popup) .leaf-floating__option');
  assert.equal(
    option['min-height'],
    'var(--leaf-dropdown-option-height,max(24px,var(--leaf-control-height)- 2px))',
  );
  assert.equal(
    dropdown('.leaf-dropdown:not(.leaf-menu__popup) .leaf-floating__option > svg').width,
    'max(12px,1em - 1px)',
  );
  assert.equal(
    dropdown('.leaf-dropdown:not(.leaf-menu__popup) .leaf-floating__option[aria-haspopup=menu]')[
      'padding-inline-end'
    ],
    'max(4px,var(--leaf-dropdown-option-padding,8px)- 4px)',
  );
  assert.equal(
    dropdown('.leaf-dropdown__group').padding,
    '4px var(--leaf-dropdown-option-padding,8px)2px',
  );
  assert.throws(
    () => dropdown('[aria-expanded=true] .leaf-dropdown__arrow'),
    /missing compiled rule/,
  );
});

async function compiledHoverMediaStyles(file) {
  const { css } = await sass.compileAsync(path.resolve(import.meta.dirname, '..', 'src', file));
  const dom = new JSDOM(`<style>${css}</style>`);
  const chunks = [];
  const visit = (rules) => {
    for (const rule of rules) {
      if (rule.conditionText === '(hover: hover)') {
        chunks.push([...rule.cssRules].map((inner) => inner.cssText).join('\n'));
      } else if ('cssRules' in rule) {
        visit(rule.cssRules);
      }
    }
  };
  visit(dom.window.document.querySelector('style').sheet.cssRules);
  dom.window.close();
  return styleDeclarations(chunks.join('\n'), `${file} @media (hover: hover)`);
}

test('calendar cells keep row spacing without changing weekday header spacing', async () => {
  const calendar = await compiledStyles('shared/calendar.scss');
  assert.equal(calendar('.leaf-calendar__weekdays').gap, '0px');
  assert.equal(calendar('.leaf-calendar__cells').gap, '4px 0');
});

test('shared clear button hovers over trailing edges with left fade and reserves no field width', async () => {
  const clear = await compiledStyles('shared/_clear.scss');
  assert.equal(
    clear('.leaf-clear').transition,
    'opacity var(--leaf-motion-fast)var(--leaf-motion-easing)',
  );
  const overlay = clear('.leaf-clear:not(.leaf-clear--anchored):not(.leaf-clear--inline)');
  assert.equal(overlay.position, 'absolute');
  assert.equal(overlay['inset-inline-end'], 'var(--leaf-clear-end,0px)');
  assert.equal(
    overlay.background,
    'linear-gradient(to right,transparent,var(--leaf-clear-surface)16px)',
  );
  assert.equal(overlay['pointer-events'], 'none');
  assert.equal(
    clear('[data-direction=rtl] .leaf-clear:not(.leaf-clear--anchored):not(.leaf-clear--inline)')
      .background,
    'linear-gradient(to left,transparent,var(--leaf-clear-surface)16px)',
  );
  assert.equal(
    clear('.leaf-clear--before-arrow:not(.leaf-clear--anchored):not(.leaf-clear--inline)')[
      'inset-inline-end'
    ],
    'var(--leaf-clear-end,29px)',
  );
  assert.equal(
    clear('.leaf-clear__button')['border-radius'],
    'min(8px,max(0px,var(--leaf-current-radius,var(--leaf-radius))- 3px))',
  );

  const hover = await compiledHoverMediaStyles('shared/_clear.scss');
  assert.equal(hover('.leaf-clear:not(.leaf-clear--always)').opacity, '0');
  assert.equal(
    hover('.leaf-clear:not(.leaf-clear--always) .leaf-clear__button')['pointer-events'],
    'none',
  );
  assert.equal(hover(':hover > .leaf-clear:not(.leaf-clear--always)').opacity, '1');
  assert.equal(hover('.leaf-clear:not(.leaf-clear--always):has(:focus-visible)').opacity, '1');
  assert.equal(
    hover(':hover > .leaf-clear:not(.leaf-clear--always) .leaf-clear__button')['pointer-events'],
    'auto',
  );

  const input = await compiledStyles('input/input.scss');
  assert.equal(input('.leaf-clear--anchored').width, '0px');
  assert.equal(input('.leaf-clear--anchored > .leaf-clear__float').position, 'absolute');
  assert.equal(
    input('.leaf-input__native:has(+ .leaf-clear:last-child)')['padding-inline-end'],
    'var(--leaf-density-field-padding)',
  );

  const select = await compiledStyles('select/select.scss');
  assert.throws(() => select('.leaf-select[data-clearable]'), /missing compiled rule/);
  const treeSelect = await compiledStyles('treeselect/treeselect.scss');
  assert.throws(() => treeSelect('.leaf-tree-select[data-clearable]'), /missing compiled rule/);
  const datePicker = await compiledStyles('datepicker/datepicker.scss');
  assert.throws(
    () => datePicker('.leaf-date-picker[data-clearable] .leaf-date-picker__input'),
    /missing compiled rule/,
  );
});

test('select multiple keeps field padding until a selection or overflow tag is present', async () => {
  const select = await compiledStyles('select/select.scss');
  assert.equal(
    select('.leaf-select:where(:dir(rtl))').padding,
    'var(--leaf-component-select-padding,0 var(--leaf-density-field-padding)0 var(--leaf-select-end-padding))',
  );
  const treeSelect = await compiledStyles('treeselect/treeselect.scss');
  assert.equal(
    treeSelect('.leaf-tree-select:where(:dir(rtl))').padding,
    'var(--leaf-component-tree-select-padding,0 var(--leaf-density-field-padding)0 var(--leaf-tree-select-end-padding))',
  );
  for (const [styles, component] of [
    [select, 'select'],
    [treeSelect, 'tree-select'],
  ]) {
    const multiple = `.leaf-${component}--multiple`;
    const withTags = `${multiple}:has([data-selection-item], [data-selection-overflow])`;
    assert.equal(
      styles(multiple)['padding-inline'],
      `var(--leaf-component-${component}-padding-left,var(--leaf-density-field-padding))var(--leaf-component-${component}-padding-right,var(--leaf-${component}-end-padding))`,
    );
    assert.equal(
      styles(withTags)['padding-inline-start'],
      `var(--leaf-component-${component}-padding-left,var(--leaf-selection-block-padding))`,
    );
    assert.equal(
      styles(`${withTags}:where(:dir(rtl))`)['padding-inline-start'],
      `var(--leaf-component-${component}-padding-right,var(--leaf-selection-block-padding))`,
    );
  }
  assert.match(select('.leaf-select--multiple')['--leaf-selection-tag-height'], /min\(28px,/);
  assert.match(
    select('.leaf-select--multiple')['--leaf-selection-tag-radius'],
    /var\(--leaf-component-select-radius,var\(--leaf-current-radius,var\(--leaf-radius\)\)\)/,
  );
  const tag = select('.leaf-selection__tag');
  assert.match(tag.height, /min\(28px,/);
  assert.equal(
    tag['border-radius'],
    'var(--leaf-selection-tag-radius,max(0px,var(--leaf-radius)- 5px))',
  );
  assert.equal(tag['box-shadow'], undefined);
  assert.equal(tag['line-height'], '1');
  const tagClose = select('.leaf-selection__tag > button');
  assert.equal(tagClose.width, '16px');
  assert.equal(tagClose.height, '16px');
  assert.equal(
    select('.leaf-selection__tag > button:hover').background,
    'var(--leaf-color-option-hover)',
  );
});

test('cascader popups reduce outer padding and space options cleanly inside columns and search results', async () => {
  const cascader = await compiledStyles('cascader/cascader.scss');
  const column = cascader('.leaf-cascader__column.leaf-scrollbar');
  assert.equal(column.flex, '0 0 auto');
  assert.equal(column.width, 'max-content');
  assert.equal(cascader('.leaf-cascader__columns')['column-gap'], '4px');
  assert.equal(
    cascader('.leaf-cascader__column + .leaf-cascader__column')['padding-inline-start'],
    '4px',
  );
  assert.equal(
    cascader('.leaf-floating.leaf-cascader__panel')['--leaf-surface-padding'],
    'var(--leaf-component-floating-padding,4px)',
  );
  assert.equal(
    cascader('.leaf-cascader__column + .leaf-cascader__column')['border-inline-start'],
    '1px solid var(--leaf-color-divider)',
  );
  for (const list of ['.leaf-cascader__column', '.leaf-cascader__search-list']) {
    const content = cascader(`${list} > .leaf-scrollbar__viewport > .leaf-scrollbar__content`);
    assert.equal(content.display, 'flex');
    assert.equal(content['flex-direction'], 'column');
    assert.equal(content.gap, '2px');
  }
});

test('popover, tooltip and color-picker popups retain their padding, surface vars and borders in full styles', async () => {
  const { css } = await sass.compileAsync(
    path.resolve(import.meta.dirname, '..', 'src', 'styles/index.scss'),
  );
  const full = styleDeclarations(css, 'styles/index.scss');
  const popover = full('.leaf-popover');
  assert.equal(
    popover['--leaf-popover-radius'],
    'var(--leaf-component-popover-radius,var(--leaf-radius-lg))',
  );
  assert.equal(
    popover['--leaf-surface-padding-top'],
    'var(--leaf-component-popover-padding-top,var(--leaf-popover-padding-block))',
  );
  assert.equal(
    popover['--leaf-surface-padding-left'],
    'var(--leaf-component-popover-padding-left,var(--leaf-popover-padding-inline))',
  );
  assert.match(popover.padding, /var\(--leaf-component-popover-padding,/);
  assert.equal(
    popover['border-color'],
    'var(--leaf-component-popover-border-color,var(--leaf-component-floating-border-color,var(--leaf-frame-border-color,var(--leaf-color-border))))',
  );
  assert.equal(
    full('.leaf-floating')['--leaf-surface-padding'],
    'var(--leaf-component-floating-padding,6px)',
  );
  assert.match(full('.leaf-tooltip').padding, /var\(--leaf-component-tooltip-padding,/);
  assert.equal(full('.leaf-color-picker__panel').padding, '0px');

  // Ensure .leaf-floating padding never appears after subclass popups due to @extend reordering.
  const lastFloatingIndex = css.lastIndexOf('.leaf-floating {');
  assert.ok(lastFloatingIndex >= 0);
  for (const cleanSelector of [
    '.leaf-tooltip {',
    '.leaf-popover {',
    '.leaf-color-picker__panel {',
  ]) {
    const index = css.indexOf(cleanSelector);
    assert.ok(index > lastFloatingIndex, `${cleanSelector} must appear after .leaf-floating`);
  }

  const popconfirm = await compiledStyles('popconfirm/popconfirm.scss');
  assert.equal(popconfirm('.leaf-popconfirm__description')['margin-top'], '4px');
  assert.equal(
    popconfirm('.leaf-popconfirm__description')['line-height'],
    'var(--leaf-line-height-sm)',
  );
  assert.equal(popconfirm('.leaf-popconfirm__actions')['margin-top'], '12px');

  const popoverViewport = full('.leaf-popover > .leaf-floating__viewport');
  assert.equal(popoverViewport['box-sizing'], 'border-box');
  assert.equal(popoverViewport.width, 'auto');
  assert.equal(popoverViewport.height, 'auto');
  assert.equal(popoverViewport.margin, '-4px');
  assert.equal(popoverViewport.padding, '4px');

  const inputNumber = await compiledStyles('inputnumber/inputnumber.scss');
  assert.equal(
    inputNumber('.leaf-input-number--split').gap,
    'var(--leaf-component-input-number-gap,8px)',
  );
  assert.equal(
    inputNumber('.leaf-input-number--split .leaf-input-number__input')['text-align'],
    'center',
  );
  const inputNumberField = inputNumber('.leaf-input-number__field');
  assert.equal(inputNumberField.width, 'auto');
  assert.equal(inputNumberField['min-width'], '0px');
  assert.equal(inputNumberField.height, 'var(--leaf-current-control-height)');
});

test('loading compiles standalone animation variants, color overrides, and reduced-motion rules', async () => {
  const loading = await compiledStyles('loading/loading.scss');
  const standalone = loading('.leaf-loading:not(.leaf-loading--wrapped)');
  assert.equal(standalone.display, 'flex');
  assert.equal(standalone['align-items'], 'center');
  assert.equal(standalone['justify-content'], 'center');

  const state = loading('.leaf-loading__state');
  assert.equal(state.display, 'flex');
  assert.equal(state['align-items'], 'center');
  assert.equal(state['justify-content'], 'center');
  assert.equal(state.width, '100%');
  assert.equal(state.height, '100%');

  const ringBefore = loading('.leaf-loading__ring::before');
  assert.equal(ringBefore.width, '78%');
  assert.equal(ringBefore.height, '78%');
  assert.equal(ringBefore['border-width'], 'max(2px,var(--leaf-spinner-size)* 0.095)');
  assert.equal(ringBefore['border-style'], 'solid');
  assert.equal(
    ringBefore['border-color'],
    'currentcolor var(--leaf-color-border)var(--leaf-color-border)',
  );
  assert.equal(ringBefore['border-top-color'], 'currentcolor');

  const spinner = loading('.leaf-loading__spinner');
  assert.match(spinner.animation, /--leaf-motion-animation,\s*leaf-loading-spin/);

  for (const selector of [
    '.leaf-loading__spinner',
    '.leaf-loading__ring',
    '.leaf-loading__dual',
    '.leaf-loading__orbit',
    '.leaf-loading__chase',
    '.leaf-loading__dots',
    '.leaf-loading__wave',
    '.leaf-loading__bars',
    '.leaf-loading__pulse',
    '.leaf-loading__grid',
    '.leaf-loading__blocks',
    '.leaf-loading__flip',
  ]) {
    const graphic = loading(selector);
    assert.equal(graphic.width, 'var(--leaf-spinner-size)');
    assert.equal(graphic.height, 'var(--leaf-spinner-size)');
    assert.equal(graphic.color, 'var(--leaf-component-loading-color,var(--leaf-color-primary))');
  }

  assert.equal(loading('.leaf-loading__orbit-track')['border-color'], 'var(--leaf-color-border)');
  assert.equal(loading('.leaf-loading__dual-outer')['border-color'], 'currentcolor transparent');
  const pulseRing = loading('.leaf-loading__pulse-ring');
  assert.equal(pulseRing['background-color'] ?? pulseRing.background, 'currentcolor');
  assert.equal(pulseRing['border-radius'], '50%');
});

test('pagination uses icon-only nav controls and keeps the neutral active page static and unclickable', async () => {
  const styles = await compiledStyles('pagination/pagination.scss');
  assert.throws(
    () => styles('.leaf-pagination > .leaf-button.leaf-pagination__nav'),
    /missing compiled rule/u,
  );

  const pageButton = styles(
    '.leaf-pagination > .leaf-button:not(.leaf-pagination__nav):not(.leaf-pagination__jump)',
  );
  assert.equal(pageButton.padding, '0px 8px');
  assert.equal(
    styles(
      '.leaf-pagination__entry > .leaf-button:not(.leaf-pagination__nav):not(.leaf-pagination__jump)',
    ).padding,
    '0px 8px',
  );
  assert.equal(styles('.leaf-pagination__jump').padding, '0px');
  const jump = '.leaf-pagination__jump';
  assert.equal(styles(`${jump} .leaf-button__content`).display, 'grid');
  assert.equal(styles(`${jump} svg`).opacity, '0');
  for (const state of [':hover:not(:disabled)', ':focus-visible']) {
    assert.equal(styles(`${jump}${state} .leaf-pagination__ellipsis`).opacity, '0');
    assert.equal(styles(`${jump}${state} svg`).opacity, '1');
  }
  assert.equal(
    styles('.leaf-pagination > .leaf-button:not([aria-current=page])')['--leaf-button-rest-color'],
    'var(--leaf-component-pagination-color,var(--leaf-color-text))',
  );

  const active = styles(
    '.leaf-pagination > .leaf-pagination__entry > .leaf-button[aria-current=page]',
  );
  assert.equal(active.color, 'var(--leaf-component-pagination-color,var(--leaf-color-text))');
  assert.equal(active['font-weight'], 'var(--leaf-heading-weight)');
  assert.equal(active.background, 'var(--leaf-color-surface-muted)');
  assert.equal(active['border-color'], 'transparent');
  assert.equal(active['box-shadow'], 'none');
  assert.equal(active.opacity, '1');
  assert.equal(active.cursor, 'default');
  assert.equal(active.translate, undefined);

  const disabledActive = styles(
    '.leaf-pagination[data-disabled] > .leaf-pagination__entry > .leaf-button[aria-current=page]:disabled',
  );
  assert.equal(disabledActive.opacity, '0.45');
  assert.equal(disabledActive.cursor, 'not-allowed');
});

test('compiled Steps align horizontal tracks, vertical nodes and completion checks', async () => {
  const steps = await compiledStyles('steps/steps.scss');
  for (const [selector, icon, track] of [
    ['.leaf-steps--sm', '16px', '3px'],
    ['.leaf-steps', '18px', '4px'],
    ['.leaf-steps--lg', '20px', '5px'],
  ]) {
    assert.equal(steps(selector)['--leaf-steps-icon-size'], icon);
    assert.equal(steps(selector)['--leaf-steps-track-size'], track);
  }
  assert.equal(steps('.leaf-steps__content')['text-align'], 'center');
  assert.equal(steps('.leaf-steps__progress')['inline-size'], 'var(--leaf-steps-percent)');
  assert.equal(steps('.leaf-steps--vertical .leaf-steps__content')['text-align'], 'start');
  const node = steps('.leaf-steps--vertical .leaf-steps__icon');
  assert.equal(node.position, 'relative');
  assert.equal(node.width, 'var(--leaf-steps-node-size)');
  assert.equal(node.height, node.width);
  const check = steps('.leaf-steps__check');
  assert.equal(check.position, 'absolute');
  assert.equal(check['inset-inline-end'], '-2px');
  assert.equal(check['inset-block-end'], '-2px');
});

test('compiled styles keep progress fixes, Popconfirm error typography, Avatar border, and virtual Tree lines', async () => {
  const progress = await compiledStyles('progress/progress.scss');
  assert.equal(progress('.leaf-progress__fill--success').background, 'var(--leaf-color-success)');
  assert.equal(
    progress('.leaf-progress:dir(rtl)')['--leaf-progress-travel-animation'],
    'leaf-progress-travel-rtl',
  );

  const popconfirm = await compiledStyles('popconfirm/popconfirm.scss');
  assert.equal(popconfirm('.leaf-popconfirm__error')['font-size'], 'var(--leaf-font-size-sm)');
  assert.equal(popconfirm('.leaf-popconfirm__error')['line-height'], 'var(--leaf-line-height-sm)');

  const upload = await compiledStyles('upload/upload.scss');
  assert.equal(
    upload('.leaf-upload__avatar[data-filled]').border,
    'var(--leaf-border-width,1px)solid var(--leaf-color-divider)',
  );

  const tree = await compiledStyles('tree/tree.scss');
  assert.equal(tree('.leaf-tree--lines .leaf-tree__row').position, 'relative');
  assert.equal(
    tree('.leaf-tree--lines .leaf-tree__indent-line')['border-inline-start'],
    '1px dashed var(--leaf-color-border)',
  );
});

test('button isolates ghost and text variants from frame borders and keeps neutral borderColor scoped to outline', async () => {
  const styles = await compiledStyles('button/button.scss');
  const solid = styles('.leaf-button:is(.leaf-button--solid)');
  assert.equal(solid['--leaf-button-rest-border'], 'transparent');
  assert.equal(
    solid['--leaf-button-frame-border'],
    'var(--leaf-frame-border-color,var(--leaf-button-rest-border))',
  );
  assert.equal(
    styles('.leaf-button:is(.leaf-button--outline)')['--leaf-button-rest-border'],
    'var(--leaf-color-border)',
  );
  assert.equal(
    styles('.leaf-button:is(.leaf-button--ghost)')['--leaf-button-frame-border'],
    'var(--leaf-button-rest-border)',
  );
  const text = styles('.leaf-button:is(.leaf-button--text)');
  assert.equal(text['--leaf-button-frame-border'], 'var(--leaf-button-rest-border)');
  const base = styles(
    '.leaf-button:is(.leaf-button--solid, .leaf-button--outline, .leaf-button--ghost, .leaf-button--text, .leaf-button--danger)',
  );
  assert.equal(
    base['--leaf-button-base-border'],
    'var(--leaf-component-button-border-color,var(--leaf-button-frame-border))',
  );
});

test('foundation tokens, primitives and floating keep sub-layer order below component styles', async () => {
  const compile = (file) => sass.compileAsync(path.resolve(import.meta.dirname, '..', 'src', file));
  const layerOrder =
    /@layer\s+leaf-ui\.tokens\s*,\s*leaf-ui\.primitives\s*,\s*leaf-ui\.floating\s*;/u;

  for (const [file, sublayer] of [
    ['styles/tokens.scss', 'leaf-ui.tokens'],
    ['scrollbar/scrollbar.scss', 'leaf-ui.primitives'],
    ['button/button.scss', 'leaf-ui.primitives'],
    ['buttongroup/buttongroup.scss', 'leaf-ui.primitives'],
    ['linkbutton/linkbutton.scss', 'leaf-ui.primitives'],
    ['shared/_floating.scss', 'leaf-ui.floating'],
  ]) {
    const { css } = await compile(file);
    assert.match(css, layerOrder, `${file} declares sub-layer order`);
    assert.match(css, new RegExp(`@layer\\s+${sublayer.replace('.', '\\.')}\\b`, 'u'), file);
    assert.doesNotMatch(
      css,
      /@layer\s+leaf-ui\s*\{/u,
      `${file} does not write directly to parent leaf-ui layer`,
    );
  }

  for (const file of ['tooltip/tooltip.scss', 'popover/popover.scss']) {
    const { css } = await compile(file);
    assert.match(
      css,
      /@layer\s+leaf-ui\s*\{/u,
      `${file} stays directly inside parent leaf-ui layer`,
    );
    assert.doesNotMatch(css, /@layer\s+leaf-ui\./u, `${file} does not drop into a sub-layer`);
  }
});

test('date picker uses a static leading icon, square day cells, and shrunk coarse month items', async () => {
  const datePicker = await compiledStyles('datepicker/datepicker.scss');
  const icon = datePicker('.leaf-date-picker__icon');
  assert.equal(icon['inset-inline-start'], 'var(--leaf-density-field-padding)');
  assert.equal(icon['pointer-events'], 'none');
  assert.equal(icon.cursor, undefined);
  assert.throws(
    () => datePicker('.leaf-date-picker[data-open] .leaf-date-picker__icon'),
    /missing compiled rule/u,
  );
  assert.equal(
    datePicker('.leaf-date-picker__input')['padding-inline'],
    'calc(var(--leaf-density-field-padding)+ 24px)var(--leaf-density-field-padding)',
  );
  const rtl = datePicker(
    '.leaf-date-picker[data-direction=rtl][data-segmented] .leaf-date-picker__input',
  );
  assert.equal(rtl['padding-left'], 'var(--leaf-density-field-padding)');
  assert.equal(rtl['padding-right'], 'calc(var(--leaf-density-field-padding)+ 24px)');

  const day = datePicker('.leaf-date-picker__day');
  assert.equal(day.display, 'flex');
  assert.equal(day.width, '100%');
  assert.equal(day.height, 'auto');
  assert.equal(day['aspect-ratio'], '1 / 1');
  assert.equal(datePicker(':where(.leaf-floating).leaf-date-picker__panel').width, '292px');

  const calendar = await compiledStyles('shared/calendar.scss');
  const coarse = calendar('.leaf-calendar__cells--coarse');
  assert.equal(coarse['justify-items'], 'center');
  assert.equal(
    calendar('.leaf-calendar__cells--coarse > .leaf-calendar__cell').width,
    'min(100%,68px)',
  );
  const coarseDay = calendar('.leaf-calendar__cells--coarse .leaf-date-picker__day');
  assert.equal(coarseDay['aspect-ratio'], 'auto');
  assert.equal(coarseDay['min-height'], '38px');
});
