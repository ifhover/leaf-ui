import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compiledStyles } from './compiled-styles.mjs';

test('Button variants and LinkButton use their theme colors and respect state overrides', async () => {
  const button = await compiledStyles('button/button.scss');
  const base = button('.leaf-button');
  assert.equal(base['--leaf-button-hover-color'], 'var(--leaf-button-base-color)');
  const danger = button('.leaf-button:is(.leaf-button--danger)');
  assert.equal(danger['--leaf-button-on-color'], 'var(--leaf-color-on-danger)');
  assert.equal(danger['--leaf-button-rest-color'], 'var(--leaf-button-on-color)');
  assert.equal(danger['--leaf-button-rest-background'], 'var(--leaf-color-danger)');
  assert.equal(danger['--leaf-button-rest-border'], 'transparent');
  assert.equal(danger['--leaf-button-rest-shadow'], 'var(--leaf-shadow-control)');
  assert.equal(
    danger['--leaf-button-hover-background'],
    'var(--leaf-component-button-background,var(--leaf-color-danger-hover))',
  );
  assert.equal(danger['--leaf-button-active-background'], 'var(--leaf-color-danger-active)');

  const ghost = button('.leaf-button:is(.leaf-button--ghost)');
  assert.equal(ghost['--leaf-button-on-color'], 'var(--leaf-color-text)');
  assert.equal(ghost['--leaf-button-rest-color'], 'var(--leaf-button-on-color)');
  assert.equal(ghost['--leaf-button-rest-background'], 'var(--leaf-color-surface-muted)');
  assert.equal(ghost['--leaf-button-rest-border'], 'transparent');
  assert.equal(ghost['--leaf-button-rest-shadow'], 'none');
  assert.equal(ghost['--leaf-button-active-color'], 'var(--leaf-button-base-color)');
  assert.equal(
    ghost['--leaf-button-hover-background'],
    'var(--leaf-component-button-background,color-mix(in srgb,var(--leaf-color-option-hover),var(--leaf-color-surface-muted)))',
  );
  assert.equal(
    ghost['--leaf-button-active-background'],
    'var(--leaf-component-button-background,var(--leaf-color-option-hover))',
  );

  const linkButton = await compiledStyles('linkbutton/linkbutton.scss');
  const linkBase = linkButton('.leaf-link-button');
  assert.equal(
    linkBase.transition,
    'var(--leaf-action-transition),text-decoration-color var(--leaf-motion-color)var(--leaf-motion-easing)',
  );
  assert.equal(linkBase['--leaf-link-button-rest-color'], 'var(--leaf-color-primary)');
  assert.equal(
    linkBase['--leaf-link-button-hover-color'],
    'var(--leaf-color-primary-hover,var(--leaf-link-button-rest-color))',
  );
  assert.equal(
    linkBase['--leaf-link-button-active-color'],
    'var(--leaf-color-primary-active,var(--leaf-link-button-hover-color))',
  );
  const linkSecondary = linkButton('.leaf-link-button--secondary');
  assert.equal(linkSecondary['--leaf-link-button-rest-color'], 'var(--leaf-color-text-muted)');
  assert.equal(linkSecondary['--leaf-link-button-hover-color'], 'var(--leaf-color-text)');
  assert.equal(linkSecondary['--leaf-link-button-active-color'], 'var(--leaf-color-text)');

  const solid = button('.leaf-button:is(.leaf-button--solid)');
  assert.equal(solid['--leaf-button-rest-shadow'], 'var(--leaf-shadow-control)');
  assert.equal(
    solid['--leaf-button-hover-background'],
    'var(--leaf-component-button-background,var(--leaf-color-primary-hover))',
  );
  assert.equal(solid['--leaf-button-active-background'], 'var(--leaf-button-active)');

  const outline = { ...base, ...button('.leaf-button:is(.leaf-button--outline)') };
  assert.equal(outline['--leaf-button-rest-color'], 'var(--leaf-color-text)');
  assert.equal(outline['--leaf-button-rest-background'], 'var(--leaf-color-surface)');
  assert.equal(outline['--leaf-button-rest-border'], 'var(--leaf-color-border)');
  assert.equal(outline['--leaf-button-rest-shadow'], 'var(--leaf-shadow-control)');
  assert.equal(outline['--leaf-button-hover-color'], 'var(--leaf-button-base-color)');
  assert.equal(outline['--leaf-button-active-color'], 'var(--leaf-button-base-color)');
  assert.equal(outline['--leaf-button-hover-border'], 'var(--leaf-button-base-border)');
  assert.equal(
    outline['--leaf-button-active-border'],
    'var(--leaf-component-button-border-color,var(--leaf-frame-border-color,var(--leaf-color-border-hover)))',
  );
  assert.equal(
    outline['--leaf-button-hover-background'],
    'color-mix(in srgb,var(--leaf-color-text)2%,var(--leaf-button-base-background))',
  );
  assert.equal(
    outline['--leaf-button-active-background'],
    'color-mix(in srgb,var(--leaf-color-text)4%,var(--leaf-button-base-background))',
  );
  const interacting = button(
    '.leaf-button:is(.leaf-button--outline):where(:hover:not(:focus-visible), :active):not(:disabled):not([data-loading])',
  );
  assert.equal(interacting['--leaf-button-rest-shadow'], 'none');
  const group = await compiledStyles('buttongroup/buttongroup.scss');
  assert.equal(
    group('.leaf-button-group')['--leaf-button-group-hover'],
    'color-mix(in srgb,var(--leaf-color-text)2%,var(--leaf-component-button-group-background,var(--leaf-color-surface)))',
  );
  const variants =
    '.leaf-button:is(.leaf-button--solid, .leaf-button--outline, .leaf-button--ghost, .leaf-button--text, .leaf-button--danger)';
  assert.throws(() => button('.leaf-button--link'), /missing compiled rule/u);
  const hover = button(
    `${variants}:hover:not(:disabled):not([data-loading]):where(:not(:focus-visible))`,
  );
  const active = button(`${variants}:active:not(:disabled):not([data-loading])`);
  assert.equal(active.translate, undefined);
  assert.equal(
    hover.color,
    'var(--leaf-component-button-hover-color,var(--leaf-button-hover-color))',
  );
  assert.equal(
    hover['border-color'],
    'var(--leaf-component-button-hover-border-color,var(--leaf-button-hover-border))',
  );
  assert.equal(
    hover['box-shadow'],
    'var(--leaf-component-button-hover-shadow,var(--leaf-button-base-shadow))',
  );
  assert.equal(
    active.color,
    'var(--leaf-component-button-active-color,var(--leaf-button-active-color))',
  );
  assert.equal(
    active['border-color'],
    'var(--leaf-component-button-active-border-color,var(--leaf-button-active-border))',
  );
  assert.equal(
    active['box-shadow'],
    'var(--leaf-component-button-active-shadow,var(--leaf-button-active-shadow))',
  );
  assert.equal(
    button(`${variants}:disabled`).color,
    'var(--leaf-component-button-disabled-color,var(--leaf-button-base-color))',
  );
});

test('line Tabs use primary selection feedback and sliding indicator without solid or pill variants', async () => {
  const tabs = await compiledStyles('tabs/tabs.scss');
  const line = tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab');
  assert.equal(
    line['--leaf-tabs-tab-color'],
    'var(--leaf-component-tabs-muted-color,var(--leaf-component-tabs-color,var(--leaf-color-text)))',
  );
  assert.equal(
    line['--leaf-tabs-tab-hover-color'],
    'var(--leaf-component-tabs-color,var(--leaf-color-primary-link-hover))',
  );
  assert.equal(
    line['--leaf-tabs-tab-active-color'],
    'var(--leaf-component-tabs-color,var(--leaf-color-primary-link-active))',
  );
  const selected = tabs(
    '.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab[aria-selected=true]',
  );
  assert.equal(
    selected['--leaf-tabs-tab-color'],
    'var(--leaf-component-tabs-color,var(--leaf-color-primary))',
  );
  for (const state of ['hover', 'active']) {
    assert.equal(selected[`--leaf-tabs-tab-${state}-color`], 'var(--leaf-tabs-tab-color)');
  }
  assert.equal(line.transition, 'color var(--leaf-motion-color)var(--leaf-motion-easing)');
  assert.equal(selected['text-shadow'], '0 0 0.25px currentColor');
  for (const state of ['hover', 'active']) {
    const selector =
      state === 'hover'
        ? '.leaf-tabs__tab:hover:not(:disabled):not([aria-selected=true]):where(:not(:focus-visible))'
        : '.leaf-tabs__tab:active:not(:disabled):not([aria-selected=true])';
    assert.equal(
      tabs(selector).color,
      `var(--leaf-component-tabs-${state}-color,var(--leaf-tabs-tab-${state}-color))`,
    );
  }
  for (const appearance of ['card', 'segmented']) {
    assert.equal(
      tabs(`.leaf-tabs--${appearance} .leaf-tabs__tab`)['--leaf-tabs-tab-color'],
      'var(--leaf-component-tabs-muted-color,var(--leaf-segmented-muted-color))',
    );
    assert.equal(
      tabs(`.leaf-tabs--${appearance} .leaf-tabs__tab[aria-selected=true]`)[
        '--leaf-tabs-tab-color'
      ],
      'var(--leaf-component-tabs-color,var(--leaf-color-text))',
    );
  }
  const indicatorAfter = tabs('.leaf-tabs__indicator::after');
  assert.equal(indicatorAfter.inset, '0px');
  assert.equal(
    indicatorAfter['box-shadow'],
    'inset 0 -2px 0 0 var(--leaf-component-tabs-indicator-color,var(--leaf-color-primary))',
  );
  assert.equal(
    tabs('.leaf-tabs--segmented .leaf-tabs__indicator')['box-shadow'],
    'var(--leaf-component-tabs-indicator-shadow,var(--leaf-shadow-sm))',
  );
  for (const selector of [
    '.leaf-tabs--solid.leaf-tabs--card .leaf-tabs__indicator',
    '.leaf-tabs--solid.leaf-tabs--segmented .leaf-tabs__indicator',
    '.leaf-tabs--pill.leaf-tabs--segmented .leaf-tabs__list',
    '.leaf-tabs--pill.leaf-tabs--segmented .leaf-tabs__indicator',
  ]) {
    assert.throws(() => tabs(selector), /missing compiled rule/u);
  }
  const countBadge = tabs('.leaf-tabs__count');
  assert.equal(countBadge['border-radius'], 'var(--leaf-radius-sm)');
  assert.equal(countBadge.padding, '1px 4px');
  assert.equal(countBadge['font-variant-numeric'], 'tabular-nums');
  assert.equal(countBadge.background, 'var(--leaf-color-surface-muted)');
  assert.equal(countBadge.color, 'var(--leaf-color-text-muted)');
  assert.equal(
    tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab .leaf-tabs__count')[
      'margin-inline-start'
    ],
    '2px',
  );
  const lineSelectedCount = tabs(
    '.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab[aria-selected=true] .leaf-tabs__count',
  );
  assert.equal(lineSelectedCount.background, 'var(--leaf-color-primary-soft)');
  assert.equal(
    lineSelectedCount.color,
    'var(--leaf-component-tabs-color,var(--leaf-color-primary))',
  );
  const cardSelectedCount = tabs(
    '.leaf-tabs--card .leaf-tabs__tab[aria-selected=true] .leaf-tabs__count',
  );
  assert.equal(cardSelectedCount.background, 'var(--leaf-color-surface)');
  assert.equal(cardSelectedCount.color, 'var(--leaf-component-tabs-color,var(--leaf-color-text))');
  const segmentedCount = tabs('.leaf-tabs--segmented .leaf-tabs__tab .leaf-tabs__count');
  assert.equal(segmentedCount.background, 'var(--leaf-color-option-hover)');
  assert.equal(segmentedCount.color, 'var(--leaf-color-text-muted)');
  const segmentedSelectedCount = tabs(
    '.leaf-tabs--segmented .leaf-tabs__tab[aria-selected=true] .leaf-tabs__count',
  );
  assert.equal(segmentedSelectedCount.background, 'var(--leaf-color-surface-muted)');
  assert.equal(
    segmentedSelectedCount.color,
    'var(--leaf-component-tabs-color,var(--leaf-color-text))',
  );
});

test('line Tabs share 0.17.x spacing, bottom hairline divider, and sliding indicator', async () => {
  const tabs = await compiledStyles('tabs/tabs.scss');
  const large = tabs('.leaf-tabs--lg');
  assert.equal(large['--leaf-tabs-item-padding'], '18px');
  assert.equal(large['--leaf-tabs-item-gap'], '8px');
  assert.equal(large['--leaf-tabs-track-padding'], '4px');
  for (const selector of [
    '.leaf-tabs__track',
    '.leaf-tabs--card .leaf-tabs__track',
    '.leaf-tabs--segmented .leaf-tabs__track',
  ]) {
    assert.match(tabs(selector).gap, /--leaf-component-tabs-gap/);
    assert.match(tabs(selector).gap, /--leaf-tabs-item-gap/);
  }
  const lineRoot = tabs('.leaf-tabs--line');
  assert.equal(lineRoot['--leaf-tabs-item-gap'], '16px');
  assert.equal(lineRoot['--leaf-tabs-line-padding-inline'], '8px');
  assert.equal(lineRoot['--leaf-tabs-line-padding-block'], '12px');
  assert.equal(
    lineRoot['--leaf-tabs-line-height'],
    'calc(var(--leaf-component-tabs-font-size,var(--leaf-current-font-size))+ 8px)',
  );
  assert.equal(
    lineRoot['--leaf-current-control-height'],
    'var(--leaf-component-tabs-height,calc(var(--leaf-tabs-line-height)+ var(--leaf-tabs-line-padding-block)*2))',
  );
  const lineSm = tabs('.leaf-tabs--line.leaf-tabs--sm');
  assert.equal(lineSm['--leaf-tabs-line-padding-block'], '8px');
  assert.equal(lineSm['--leaf-current-font-size'], 'var(--leaf-font-size)');
  assert.equal(tabs('.leaf-tabs--line.leaf-tabs--lg')['--leaf-tabs-line-padding-block'], '16px');
  const line = tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab');
  assert.equal(line['padding-inline'], 'var(--leaf-tabs-line-padding-inline)');
  assert.equal(tabs('.leaf-tabs__tab svg').display, 'block');
  assert.equal(tabs('.leaf-tabs__icon').display, 'inline-flex');
  const lineIndicator = tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__indicator');
  assert.equal(lineIndicator['inset-block'], '0px');
  assert.equal(lineIndicator.height, 'auto');
  assert.equal(lineIndicator.transform, 'translateX(var(--leaf-indicator-x,0px))');
  assert.equal(line['border-radius'], '0px');
  assert.equal(line['min-height'], 'var(--leaf-current-control-height)');
  assert.equal(line['line-height'], 'var(--leaf-tabs-line-height)');
  assert.match(
    tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__indicator[data-animate=true]')
      .transition,
    /transform var\(--leaf-motion-slow\)var\(--leaf-motion-easing\)/,
  );
  const headerDivider = tabs('.leaf-tabs--line > .leaf-tabs__header::before');
  assert.equal(headerDivider['border-block-end'], '1px solid');
  assert.equal(
    headerDivider['border-block-end-color'],
    'var(--leaf-component-tabs-border-color,var(--leaf-color-divider))',
  );
  const bottomRule = tabs('.leaf-tabs--line.leaf-tabs--bottom > .leaf-tabs__header::before');
  assert.equal(bottomRule.top, '0px');
  assert.equal(bottomRule.bottom, 'auto');
  assert.equal(
    tabs('.leaf-tabs--line.leaf-tabs--bottom > .leaf-tabs__header .leaf-tabs__indicator::after')[
      'box-shadow'
    ],
    'inset 0 2px 0 0 var(--leaf-component-tabs-indicator-color,var(--leaf-color-primary))',
  );
  assert.throws(
    () => tabs('.leaf-tabs--line > .leaf-tabs__header .leaf-tabs__tab::after'),
    /missing compiled rule/u,
  );
  const card = await compiledStyles('card/card.scss');
  assert.equal(card('.leaf-card__tabs')['--leaf-current-control-height'], undefined);
  const cardHeader = card('.leaf-card__tabs > .leaf-tabs__header');
  assert.equal(cardHeader['padding-block'], '0px');
  assert.equal(cardHeader['min-height'], undefined);
  assert.equal(cardHeader['border-block-end'], undefined);
  for (const property of ['padding', 'gap']) {
    assert.equal(tabs('.leaf-tabs')[`--leaf-tabs-item-${property}`], 'initial');
  }
});

test('field popup text follows scoped control typography while keeping explicit font overrides', async () => {
  for (const [file, selector, component] of [
    ['select/select.scss', '.leaf-floating.leaf-select__panel', 'select'],
    ['autocomplete/autocomplete.scss', '.leaf-floating.leaf-autocomplete__panel', 'auto-complete'],
    ['cascader/cascader.scss', '.leaf-floating.leaf-cascader__panel', 'cascader'],
    ['treeselect/treeselect.scss', '.leaf-floating.leaf-tree-select__panel', 'tree-select'],
    ['datepicker/datepicker.scss', '.leaf-floating.leaf-picker-panel', 'date-picker'],
  ]) {
    const rule = await compiledStyles(file);
    assert.equal(
      rule(selector)['font-size'],
      `var(--leaf-component-${component}-font-size,var(--leaf-current-font-size,var(--leaf-font-size)))`,
      file,
    );
  }
  const treeSelect = await compiledStyles('treeselect/treeselect.scss');
  assert.equal(
    treeSelect('.leaf-tree-select__panel .leaf-tree')['font-size'],
    'var(--leaf-component-tree-font-size,inherit)',
  );
});

test('compiled option and selection consumers expose their shared family roles', async () => {
  for (const [component, family, property, value] of [
    ['dropdown', 'danger-soft', 'background', 'danger-soft'],
    ['menu', 'danger-soft', 'active-background', 'danger-soft-hover'],
  ]) {
    const rule = await compiledStyles(`${component}/${component}.scss`);
    assert.equal(
      rule(`.leaf-${component}`)[`--leaf-${family}-${property}`],
      `var(--leaf-color-${value})`,
    );
  }
});

test('compiled solid selections retain base fills, foregrounds and visible boundaries', async () => {
  for (const [file, selector, border] of [
    [
      'calendar/calendar.scss',
      '.leaf-calendar-view__cell[aria-selected=true] .leaf-calendar-view__day:not(:disabled) .leaf-calendar-view__number',
      'box-shadow',
    ],
    ['datepicker/datepicker.scss', '.leaf-date-picker__day--selected', 'box-shadow'],
  ]) {
    const rule = await compiledStyles(file);
    const selected = rule(selector);
    assert.equal(selected.background, 'var(--leaf-color-primary)');
    assert.equal(selected.color, 'var(--leaf-color-on-primary)');
    assert.ok(selected[border].includes('--leaf-color-primary'), `${file}: selected boundary`);
  }
});

test('compiled Steps match titles to segments and use success for completion checks', async () => {
  const steps = await compiledStyles('steps/steps.scss');
  for (const [state, color] of [
    ['finish', 'var(--leaf-color-primary)'],
    ['process', 'var(--leaf-color-primary)'],
    ['error', 'var(--leaf-color-danger)'],
  ]) {
    const item = steps(`.leaf-steps__item[data-status=${state}]`);
    assert.equal(item['--leaf-steps-track-color'], color);
    assert.equal(item.color, 'var(--leaf-steps-track-color)');
  }
  assert.equal(steps('.leaf-steps__content').color, 'inherit');
  assert.equal(steps('.leaf-steps__description').color, 'var(--leaf-color-text-muted)');
  assert.equal(steps('.leaf-steps__track').background, 'var(--leaf-steps-track-color)');
  assert.equal(steps('.leaf-steps__progress').background, 'var(--leaf-steps-track-color)');
  assert.equal(steps('.leaf-steps__check').background, 'var(--leaf-color-success)');
  assert.equal(steps('.leaf-steps__check').color, 'var(--leaf-color-on-success)');
  assert.equal(
    steps('.leaf-steps--vertical .leaf-steps__item:not(:last-child)::before').background,
    'var(--leaf-color-border)',
  );
});

test('compiled tree drag preview keeps the medium shadow role', async () => {
  const rule = await compiledStyles('tree/tree.scss');
  assert.equal(rule('.leaf-tree__drag-preview')['box-shadow'], 'var(--leaf-shadow-md)');
});

test('Menu popup and inline rows share text and interaction paint', async () => {
  const menu = await compiledStyles('menu/menu.scss');
  for (const selector of [
    '.leaf-menu__item',
    '.leaf-menu__popup.leaf-dropdown .leaf-floating__option',
  ]) {
    assert.equal(
      menu(selector).color,
      'var(--leaf-menu-item-color,var(--leaf-menu-unselected-color))',
    );
    assert.equal(
      menu(
        `${selector}:is(:hover, :focus-visible, :active):not(:disabled):not([aria-disabled=true])`,
      ).background,
      'transparent',
    );
  }
  assert.equal(menu('.leaf-menu__popup.leaf-dropdown').color, menu('.leaf-menu').color);
  assert.equal(menu('.leaf-menu__popup.leaf-dropdown .leaf-dropdown__arrow').color, 'inherit');
});

test('Menu shares one neutral palette across inline and floating items', async () => {
  const menu = await compiledStyles('menu/menu.scss');
  for (const selector of ['.leaf-menu', '.leaf-menu__popup']) {
    const palette = menu(selector);
    assert.equal(
      palette['--leaf-menu-unselected-color'],
      'color-mix(in srgb,currentColor 80%,transparent)',
    );
    assert.equal(palette['--leaf-menu-neutral-background'], 'var(--leaf-color-surface-muted)');
    assert.equal(
      palette['--leaf-menu-hover-background'],
      'color-mix(in srgb,var(--leaf-color-option-hover)32%,transparent)',
    );
    for (const state of ['selected', 'active']) {
      assert.equal(
        palette[`--leaf-menu-${state}-background`],
        'var(--leaf-menu-neutral-background)',
      );
    }
  }
  assert.equal(menu('.leaf-menu__item::before').inset, '0px');
  assert.equal(menu('.leaf-menu__submenu .leaf-menu__item').height, undefined);
  assert.equal(
    menu('.leaf-menu__submenu .leaf-menu__item')['min-height'],
    'var(--leaf-control-height)',
  );
  assert.equal(
    menu('.leaf-menu__popup.leaf-dropdown .leaf-floating__option')['min-height'],
    'var(--leaf-control-height)',
  );
  for (const variant of ['raised', 'primary']) {
    assert.throws(() => menu(`.leaf-menu--${variant}`), /missing compiled rule/u);
  }
});

test('ColorPicker uses shared Input geometry and centers swatch-only triggers', async () => {
  const picker = await compiledStyles('colorpicker/colorpicker.scss');
  const input = await compiledStyles('input/input.scss');
  for (const property of ['border-radius', 'border', 'height', 'padding-inline']) {
    assert.equal(picker('.leaf-input')[property], input('.leaf-input')[property]);
  }
  assert.equal(
    picker('.leaf-color-picker:not([data-show-text]) .leaf-color-picker__trigger')[
      'justify-content'
    ],
    'center',
  );
});

test('Input fills its shell and only rounds native edges that meet the outer frame', async () => {
  const input = await compiledStyles('input/input.scss');
  assert.equal(input('.leaf-input')['padding-inline'], '0px');
  const native = input('.leaf-input__native');
  assert.equal(native.width, '100%');
  assert.equal(native.height, '100%');
  assert.equal(native.padding, '0px');
  assert.equal(native['border-radius'], '0px');
  for (const [child, side] of [
    ['first', 'start'],
    ['last', 'end'],
  ]) {
    const edge = input(`.leaf-input__native:${child}-child`);
    assert.equal(edge[`padding-inline-${side}`], 'var(--leaf-density-field-padding)');
    for (const corner of ['start', 'end']) {
      assert.equal(
        edge[`border-${corner}-${side}-radius`],
        'max(0px,var(--leaf-component-input-radius,var(--leaf-current-radius,var(--leaf-radius)))- var(--leaf-field-border-width))',
      );
      assert.equal(
        input(`.leaf-input-group--compact > *:not(:${child}-child) > .leaf-input__native`)[
          `border-${corner}-${side}-radius`
        ],
        '0px',
      );
    }
    const affix =
      child === 'first'
        ? '.leaf-input > :first-child:not(.leaf-input__native)'
        : '.leaf-input > :last-child:not(.leaf-input__native, .leaf-clear)';
    assert.equal(input(affix)[`margin-inline-${side}`], 'var(--leaf-density-field-padding)');
  }
});

test('choice rows retain neutral hover and preserve their selected surface during hover', async () => {
  for (const [file, selector, selectedAccent] of [
    ['select/select.scss', '.leaf-select__panel .leaf-floating__option', true],
    ['cascader/cascader.scss', '.leaf-cascader__panel .leaf-floating__option', true],
    ['timepicker/timepicker.scss', '.leaf-time-picker__column .leaf-floating__option', true],
    ['tree/tree.scss', '.leaf-tree__row', false],
    ['autocomplete/autocomplete.scss', '.leaf-autocomplete__panel .leaf-floating__option', false],
    [
      'dropdown/dropdown.scss',
      '.leaf-dropdown:not(.leaf-menu__popup) .leaf-floating__option',
      false,
    ],
  ]) {
    const rule = await compiledStyles(file);
    assert.equal(rule(selector).color, 'inherit', file);
    const layer = rule(`${selector}::before`);
    assert.equal(layer.background, 'transparent', file);
    assert.equal(layer.inset, '0px', file);
    assert.equal(
      layer.transition,
      'background-color var(--leaf-motion-color)var(--leaf-motion-easing)',
      file,
    );
    const activeSelector = selectedAccent
      ? `${selector}:is(:hover, :focus-visible, :active, [data-highlighted=true]):not(:disabled):not([aria-disabled=true]):not([data-disabled]):not([aria-selected=true]):not([data-selected])::before`
      : `${selector}:is(:hover, :focus-visible, :active, [data-highlighted=true]):not(:disabled):not([aria-disabled=true]):not([data-disabled])::before`;
    assert.equal(
      rule(activeSelector).background,
      'color-mix(in srgb,var(--leaf-color-option-hover)32%,transparent)',
      file,
    );
    if (selectedAccent) {
      assert.equal(
        rule(`${selector}:is([aria-selected=true], [data-selected])::before`).background,
        file === 'timepicker/timepicker.scss'
          ? 'var(--leaf-color-primary-soft)'
          : 'var(--leaf-color-surface-muted)',
        file,
      );
    }
    assert.equal(
      rule(`${selector}:is([aria-selected=true], [aria-checked=true], [data-selected])`).color,
      'inherit',
      file,
    );
    assert.equal(
      rule(`${selector}:is(:disabled, [aria-disabled=true], [data-disabled])`).color,
      'var(--leaf-color-text-muted)',
      file,
    );
  }
  const treeSelect = await compiledStyles('treeselect/treeselect.scss');
  const treeSelectRow =
    '.leaf-tree-select__panel .leaf-tree__row:is([aria-selected=true], [data-selected], .leaf-tree__item[aria-checked=true] > *)';
  assert.equal(
    treeSelect(`${treeSelectRow}::before`).background,
    'var(--leaf-color-surface-muted)',
  );
  assert.equal(
    treeSelect(
      `${treeSelectRow}:is(:hover, :focus-visible, :active, [data-highlighted=true]):not(:disabled):not([aria-disabled=true]):not([data-disabled])::before`,
    ).background,
    'var(--leaf-color-surface-muted)',
  );
});
