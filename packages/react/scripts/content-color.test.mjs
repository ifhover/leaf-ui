import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import path from 'node:path';
import { test } from 'node:test';
import { compiledStyles } from './compiled-styles.mjs';

const PACKAGE_ROOT = path.resolve(import.meta.dirname, '..');
const TARGET_FILES = [
  'filelist/filelist.scss',
  'avatar/avatar.scss',
  'badge/badge.scss',
  'progress/progress.scss',
  'breadcrumb/breadcrumb.scss',
];

test('tables use subtle neutral headers with trailing short column dividers', async () => {
  const table = await compiledStyles('table/table.scss');
  const surface = table('.leaf-table');
  assert.equal(surface.background, 'var(--leaf-table-surface)');
  assert.equal(
    surface['--leaf-table-header-background'],
    'var(--leaf-component-table-header-background,var(--leaf-component-table-background,color-mix(in srgb,var(--leaf-table-surface),var(--leaf-color-surface-muted))))',
  );
  assert.equal(surface['--leaf-table-header-color'], 'var(--leaf-table-text)');
  assert.equal(surface['border-radius'], 'var(--leaf-table-radius)var(--leaf-table-radius)0 0');
  assert.equal(surface.border, '0px');
  assert.equal(surface['box-shadow'], 'none');
  assert.throws(() => table('.leaf-table__panel'), /missing compiled rule/);
  assert.throws(() => table('.leaf-table__header::after'), /missing compiled rule/);
  assert.equal(table('.leaf-table__header')['clip-path'], undefined);
  assert.equal(
    table('.leaf-table__column-header').background,
    'var(--leaf-table-header-background)',
  );
  assert.equal(
    table('.leaf-table__column-header')['border-block-end'],
    'var(--leaf-table-border-width)solid var(--leaf-table-divider)',
  );
  const split = table(
    '.leaf-table__column-header:not(:last-child):not(.leaf-table__utility):not([colspan])::after',
  );
  assert.equal(split.width, '1px');
  assert.equal(split.height, '1.6em');
  assert.equal(split.background, 'var(--leaf-table-header-split)');
  assert.equal(table('.leaf-table__resize::after').background, 'transparent');
  assert.equal(
    table('.leaf-table__resize[data-resizing]::after').background,
    'var(--leaf-color-primary)',
  );
  assert.throws(() => table('.leaf-table__cell[data-pin-edge]::after'), /missing compiled rule/);
  assert.equal(surface['--leaf-table-pin-shadow'], 'rgb(0 0 0/0.06)');
  assert.equal(
    table(
      '[data-leaf-theme=dark] .leaf-table:not([data-leaf-theme=dark] [data-leaf-theme=light] .leaf-table)',
    )['--leaf-table-pin-shadow'],
    'rgb(0 0 0/0.55)',
  );
  const pinEdge = table('.leaf-table__cell[data-pin-edge]::before');
  assert.equal(pinEdge.width, '30px');
  assert.equal(pinEdge.opacity, '0');
  assert.equal(pinEdge['pointer-events'], 'none');
  assert.equal(pinEdge['inset-block'], '0 calc(0px - var(--leaf-table-border-width))');
  assert.equal(pinEdge.transition, 'opacity var(--leaf-motion-color)var(--leaf-motion-easing)');
  const startPinEdge = table('.leaf-table__cell[data-pinned=start][data-pin-edge]::before');
  assert.equal(startPinEdge['inset-inline-end'], '-30px');
  assert.equal(startPinEdge['box-shadow'], 'inset 10px 0 8px -8px var(--leaf-table-pin-shadow)');
  assert.equal(
    table('.leaf-table--bordered .leaf-table__cell[data-pinned=start][data-pin-edge]::before')[
      'inset-inline-end'
    ],
    'calc(-30px - var(--leaf-table-border-width))',
  );
  const endPinEdge = table('.leaf-table__cell[data-pinned=end][data-pin-edge]::before');
  assert.equal(endPinEdge['inset-inline-start'], '-30px');
  assert.equal(endPinEdge['box-shadow'], 'inset -10px 0 8px -8px var(--leaf-table-pin-shadow)');
  assert.equal(table('.leaf-table__column-header[data-pinned]')['z-index'], '3');
  assert.equal(table('.leaf-table__cell[data-ellipsis][data-pin-edge]').overflow, 'visible');
  assert.equal(
    table('.leaf-table:dir(rtl) .leaf-table__cell[data-pinned=start][data-pin-edge]::before')[
      'box-shadow'
    ],
    'inset -10px 0 8px -8px var(--leaf-table-pin-shadow)',
  );
  assert.equal(
    table('.leaf-table:dir(rtl) .leaf-table__cell[data-pinned=end][data-pin-edge]::before')[
      'box-shadow'
    ],
    'inset 10px 0 8px -8px var(--leaf-table-pin-shadow)',
  );
  assert.equal(
    table('.leaf-table[data-pinning-overflow] .leaf-table__cell[data-pin-edge]::before').display,
    'none',
  );
  assert.equal(
    table(
      '.leaf-table:not([data-pinning-overflow]):not([data-scroll-start]) .leaf-table__cell[data-pinned=start][data-pin-edge]::before',
    ).opacity,
    '1',
  );
  assert.equal(
    table(
      '.leaf-table:not([data-pinning-overflow]):not([data-scroll-end]) .leaf-table__cell[data-pinned=end][data-pin-edge]::before',
    ).opacity,
    '1',
  );
});

test('headers use semibold typography and sm/md size-dependent padding', async () => {
  const table = await compiledStyles('table/table.scss');
  assert.equal(table('.leaf-table__column-header')['font-size'], 'inherit');
  assert.equal(table('.leaf-table')['line-height'], '1.5714285714');
  assert.equal(
    table('.leaf-table__column-header')['font-weight'],
    'var(--leaf-table-header-font-weight,var(--leaf-font-weight))',
  );
  assert.throws(() => table('.leaf-table--sm .leaf-table__column-header'), /missing compiled rule/);
  assert.equal(
    table('.leaf-table__column-header')['padding-block'],
    'var(--leaf-table-heading-gap)',
  );
  assert.equal(table('.leaf-table')['font-variant-numeric'], 'tabular-nums');
  assert.equal(table('.leaf-table')['--leaf-table-heading-gap'], 'var(--leaf-table-padding-block)');
  assert.equal(table('.leaf-table')['--leaf-table-padding-block'], '12px');
  assert.equal(table('.leaf-table')['--leaf-table-padding-inline'], '16px');
  assert.equal(table('.leaf-table--sm')['--leaf-table-padding-block'], '8px');
  assert.equal(table('.leaf-table--sm')['--leaf-table-padding-inline'], '12px');
  assert.equal(table('.leaf-table--md')['--leaf-table-padding-block'], '12px');
  assert.equal(table('.leaf-table--md')['--leaf-table-padding-inline'], '16px');
  assert.throws(() => table('.leaf-table--lg'), /missing compiled rule/);
});

test('card tables share a surface with the header and inset both ends of the pagination bar', async () => {
  const table = await compiledStyles('table/table.scss');
  const card = '.leaf-table-wrapper--card';
  assert.equal(table('.leaf-table-wrapper')['box-shadow'], undefined);
  assert.equal(
    table(card)['box-shadow'],
    'var(--leaf-component-table-shadow,var(--leaf-surface-shadow,var(--leaf-shadow-rest)))',
  );
  const bar = `${card} > .leaf-table__pagination-bar`;
  assert.equal(table(card).background, table('.leaf-table')['--leaf-table-surface']);
  assert.equal(
    table(`${card} > .leaf-table__content > .leaf-table`)['--leaf-table-header-background'],
    'var(--leaf-component-table-header-background,var(--leaf-table-surface))',
  );
  for (const size of ['sm', 'md']) {
    assert.equal(
      table(`.leaf-table-wrapper--${size}`)['--leaf-table-padding-inline'],
      table(`.leaf-table--${size}`)['--leaf-table-padding-inline'],
    );
  }
  assert.equal(table(bar)['padding-left'], table('.leaf-table')['--leaf-table-edge-start']);
  assert.equal(table(bar)['padding-right'], table('.leaf-table')['--leaf-table-edge-end']);
  const nav = `${bar} > .leaf-table__pagination`;
  assert.equal(table(nav)['justify-content'], 'flex-end');
  assert.equal(table(`${nav} > .leaf-pagination__total`)['margin-inline-end'], 'auto');
});

test('bordered tables add an outer frame and full cell grid while hiding short header dividers', async () => {
  const table = await compiledStyles('table/table.scss');
  const bordered = table('.leaf-table--bordered');
  const frame = 'var(--leaf-table-border-width)solid var(--leaf-table-border-color)';
  assert.equal(bordered.border, frame);
  assert.equal(bordered['border-radius'], 'var(--leaf-table-radius)');
  assert.equal(
    table('.leaf-table--bordered .leaf-table__cell:not(:last-child)')['border-inline-end'],
    frame,
  );
  const finalRow =
    ':is(.leaf-table__body, .leaf-table__footer):last-child > .leaf-table__row:nth-last-child(1 of :not([hidden]))';
  assert.equal(
    table(`.leaf-table--bordered ${finalRow} > .leaf-table__cell`)['border-block-end'],
    '0px',
  );
  assert.equal(table('.leaf-table--bordered .leaf-table__column-header::after').display, 'none');
});

test('segmented progress keeps the outer track radius and removes inner fill curves', async () => {
  const progress = await compiledStyles('progress/progress.scss');
  assert.equal(
    progress('.leaf-progress__track--segments > .leaf-progress__fill')['border-radius'],
    '0px',
  );
  assert.equal(progress('.leaf-progress__track')['border-radius'], '100px');
});

test('tables use softened frame borders, subtle text hover/stripe tints, and hover-matched selection', async () => {
  const table = await compiledStyles('table/table.scss');
  const palette = table('.leaf-table');
  assert.equal(palette['--leaf-table-header-color'], 'var(--leaf-table-text)');
  assert.equal(
    palette['--leaf-table-frame-color'],
    'color-mix(in srgb,var(--leaf-color-divider)70%,var(--leaf-table-surface))',
  );
  assert.equal(palette['--leaf-table-divider'], 'var(--leaf-table-border-color)');
  assert.equal(
    palette['--leaf-table-header-split'],
    'var(--leaf-component-table-border-color,var(--leaf-frame-border-color,var(--leaf-color-border)))',
  );
  assert.equal(
    palette['--leaf-table-border-color'],
    'var(--leaf-component-table-border-color,var(--leaf-frame-border-color,var(--leaf-table-frame-color)))',
  );
  assert.equal(
    palette['--leaf-table-surface'],
    'var(--leaf-component-table-background,var(--leaf-color-surface))',
  );
  assert.equal(
    palette['--leaf-table-hover-background'],
    'color-mix(in srgb,var(--leaf-table-text)2%,var(--leaf-table-surface))',
  );
  assert.equal(
    palette['--leaf-table-striped-background'],
    'color-mix(in srgb,var(--leaf-table-text)2%,var(--leaf-table-surface))',
  );
  assert.equal(palette['--leaf-table-selected-background'], 'var(--leaf-table-hover-background)');
  assert.equal(palette['--leaf-table-selected-hover-background'], undefined);
  assert.equal(
    palette['--leaf-table-header-sort-background'],
    'var(--leaf-component-table-background,var(--leaf-color-surface-muted))',
  );
  assert.equal(palette['--leaf-table-body-sort-background'], 'var(--leaf-table-header-background)');
  assert.equal(
    table(
      '.leaf-table__body > .leaf-table__row:not(.leaf-table__state-row):not([data-selected]):hover',
    )['--leaf-table-row-background'],
    'var(--leaf-table-hover-background)',
  );
  assert.equal(
    table('.leaf-table__body > .leaf-table__row[data-selected]')['--leaf-table-row-background'],
    'var(--leaf-table-selected-background)',
  );
  assert.throws(
    () => table('.leaf-table__body > .leaf-table__row[data-selected]:hover'),
    /missing compiled rule/u,
  );
  assert.equal(
    table('.leaf-table--striped .leaf-table__body > .leaf-table__row[data-striped]')[
      '--leaf-table-row-base'
    ],
    'var(--leaf-table-striped-background)',
  );
  assert.equal(
    table('.leaf-table--striped .leaf-table__body > .leaf-table__row > .leaf-table__cell')[
      'border-block-end'
    ],
    '0px',
  );
  assert.equal(
    table('.leaf-table__cell')['border-block-end'],
    'var(--leaf-table-border-width)solid var(--leaf-table-divider)',
  );
});

test('table outer cell insets and utility columns align with reading edges in both directions', async () => {
  const table = await compiledStyles('table/table.scss');
  const root = table('.leaf-table');
  assert.equal(
    root['--leaf-table-edge-start'],
    'var(--leaf-component-table-padding-left,var(--leaf-table-padding-inline))',
  );
  assert.equal(
    root['--leaf-table-edge-end'],
    'var(--leaf-component-table-padding-right,var(--leaf-table-padding-inline))',
  );
  for (const rtlRoot of ['[dir=rtl] .leaf-table', '.leaf-table[dir=rtl]']) {
    assert.equal(
      table(rtlRoot)['--leaf-table-edge-start'],
      'var(--leaf-component-table-padding-right,var(--leaf-table-padding-inline))',
    );
    assert.equal(
      table(rtlRoot)['--leaf-table-edge-end'],
      'var(--leaf-component-table-padding-left,var(--leaf-table-padding-inline))',
    );
  }
  assert.equal(root['--leaf-table-utility-padding-start'], 'var(--leaf-table-edge-start)');
  const utility = table('.leaf-table__utility');
  assert.equal(utility['text-align'], 'start');
  assert.equal(
    table('.leaf-table__selection')['--leaf-table-selection-width'],
    'calc(var(--leaf-table-utility-padding-start)+ 18px)',
  );
  assert.equal(table('.leaf-table__selection').width, 'var(--leaf-table-selection-width)');
  assert.equal(table('.leaf-table__selection')['min-width'], 'var(--leaf-table-selection-width)');
  assert.equal(table('.leaf-table__selection-col').width, 'var(--leaf-table-selection-width)');
  assert.equal(
    table('.leaf-table--bordered .leaf-table__selection')['--leaf-table-selection-width'],
    'calc(var(--leaf-table-utility-padding-start)+ 18px + var(--leaf-table-border-width))',
  );
  assert.equal(
    table('.leaf-table--bordered .leaf-table__selection-col')['--leaf-table-selection-width'],
    'calc(var(--leaf-table-utility-padding-start)+ 18px + var(--leaf-table-border-width))',
  );
  assert.equal(
    table('.leaf-table__cell.leaf-table__selection')['padding-inline'],
    'var(--leaf-table-utility-padding-start)0',
  );
  assert.equal(table('.leaf-table__expansion')['--leaf-table-expansion-start'], '8px');
  assert.equal(
    table('.leaf-table__expansion:first-child')['--leaf-table-expansion-start'],
    'max(0px,calc(var(--leaf-table-utility-padding-start)-(var(--leaf-table-expand-size)- 14px)/2))',
  );
  assert.equal(
    table('.leaf-table__expansion-col:first-child')['--leaf-table-expansion-start'],
    'max(0px,calc(var(--leaf-table-utility-padding-start)-(var(--leaf-table-expand-size)- 14px)/2))',
  );
  assert.equal(table('.leaf-table__expansion').width, 'var(--leaf-table-expansion-width)');
  assert.equal(table('.leaf-table__expansion')['min-width'], 'var(--leaf-table-expansion-width)');
  assert.equal(
    table('.leaf-table--bordered .leaf-table__expansion')['--leaf-table-expansion-width'],
    'calc(var(--leaf-table-expansion-start)+ var(--leaf-table-expand-size)+ var(--leaf-table-border-width))',
  );
  assert.equal(
    table('.leaf-table__cell.leaf-table__expansion')['padding-inline'],
    'var(--leaf-table-expansion-start)0',
  );
  assert.equal(
    table(
      '.leaf-table__row:not([aria-hidden=true]) > .leaf-table__cell:first-child:not(.leaf-table__state-cell):not(.leaf-table__utility)',
    )['padding-inline-start'],
    'var(--leaf-table-edge-start)',
  );
  assert.equal(
    table(
      '.leaf-table__row:not([aria-hidden=true]) > .leaf-table__cell:last-child:not(.leaf-table__state-cell):not(.leaf-table__utility)',
    )['padding-inline-end'],
    'var(--leaf-table-edge-end)',
  );
  const sort = table('.leaf-table__sort');
  assert.equal(sort.display, 'flex');
  assert.equal(sort.width, '100%');
  assert.equal(
    table('.leaf-table__sort-icons svg[data-active]').color,
    'var(--leaf-color-primary)',
  );
  assert.equal(table('.leaf-table__sort-down').rotate, '180deg');
  assert.equal(table('.leaf-table__cell[data-ellipsis]')['text-overflow'], 'ellipsis');
  assert.equal(
    table('.leaf-table__cell[data-ellipsis] > .leaf-table__row-content')['text-overflow'],
    'ellipsis',
  );
  assert.equal(
    table('.leaf-table__cell[data-ellipsis] .leaf-table__tree-content')['text-overflow'],
    'ellipsis',
  );
});

function stripComments(source) {
  return source.replace(/\/\*[\s\S]*?\*\//gu, '').replace(/(^|[^:])\/\/[^\n\r]*/gu, '$1');
}

function exceptionKey({ file, expression }) {
  return `${file}\0${expression}`;
}

async function readTargets() {
  return new Map(
    await Promise.all(
      TARGET_FILES.map(async (file) => [
        file,
        await fs.readFile(path.join(PACKAGE_ROOT, 'src', file), 'utf8'),
      ]),
    ),
  );
}

const EXTERNAL_CUSTOM_PROPERTY_CONSUMERS = [
  {
    file: 'filelist/filelist.scss',
    variable: '--leaf-button-height',
    consumer: 'button/button.scss',
    reason: 'FileList constrains the private ButtonControl height.',
  },
  {
    file: 'filelist/filelist.scss',
    variable: '--leaf-button-radius',
    consumer: 'button/button.scss',
    reason: 'FileList constrains the private ButtonControl radius.',
  },
  {
    file: 'filelist/filelist.scss',
    variable: '--leaf-button-icon-size',
    consumer: 'button/button.scss',
    reason: 'FileList constrains the private ButtonControl icon size.',
  },
  {
    file: 'filelist/filelist.scss',
    variable: '--leaf-button-rest-color',
    consumer: 'button/button.scss',
    reason: 'FileList rests its private text actions in muted ink.',
  },
  {
    file: 'filelist/filelist.scss',
    variable: '--leaf-text-action-color',
    consumer: 'styles/_mixins.scss',
    reason: 'FileList download links rest in muted ink through the shared text action.',
  },
];

test('compiled content components retain semantic roles independent of SCSS layout', async () => {
  for (const [file, selector, property, value] of [
    ['avatar/avatar.scss', '.leaf-avatar', 'border-color', 'var(--leaf-color-surface)'],
    [
      'avatar/avatar.scss',
      '.leaf-avatar[data-avatar-framed]',
      'border-color',
      'var(--leaf-component-avatar-border-color,var(--leaf-avatar-image-color,var(--leaf-color-border)))',
    ],
    ['badge/badge.scss', '.leaf-badge', '--leaf-badge-on-color', 'var(--leaf-color-on-danger)'],
    [
      'progress/progress.scss',
      '.leaf-progress',
      '--leaf-progress-color',
      'var(--leaf-color-primary)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card',
      'box-shadow',
      'var(--leaf-component-data-card-shadow,var(--leaf-surface-shadow,var(--leaf-shadow-rest)))',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card',
      'background',
      'var(--leaf-component-data-card-background,var(--leaf-color-surface))',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card',
      'color',
      'var(--leaf-component-data-card-color,var(--leaf-color-text))',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__description',
      'color',
      'var(--leaf-component-data-card-muted-color,var(--leaf-color-text-muted))',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__icon[data-color=warning]',
      '--leaf-status-label-base',
      'var(--leaf-color-warning)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__icon[data-color=warning]',
      '--leaf-status-label-foreground',
      'var(--leaf-color-on-warning)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__icon',
      'background',
      'var(--leaf-status-label-base)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__icon',
      'color',
      'var(--leaf-status-label-foreground)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__value-description',
      'color',
      'var(--leaf-component-data-card-muted-color,var(--leaf-color-text-muted))',
    ],
    ['datacard/datacard.scss', '.leaf-data-card__chart', 'color', 'var(--leaf-color-primary)'],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__change[data-direction=up]',
      'color',
      'var(--leaf-color-success-ink)',
    ],
    [
      'datacard/datacard.scss',
      '.leaf-data-card__change[data-direction=down]',
      'color',
      'var(--leaf-color-danger-ink)',
    ],
    ['filelist/filelist.scss', '.leaf-file-list__icon', 'background', 'var(--leaf-file-inset)'],
    [
      'tag/tag.scss',
      '.leaf-tag',
      '--leaf-tag-close-background',
      'var(--leaf-status-label-close-background)',
    ],
  ]) {
    const rule = await compiledStyles(file);
    assert.equal(rule(selector)[property], value, `${file}: ${property}`);
  }
});

test('image previews share the card surfaces and keep the whole image visible above the thumbnails', async () => {
  const styles = await compiledStyles('image/image.scss');
  assert.equal(
    styles('.leaf-image-viewer').background,
    'var(--leaf-preview-overlay,var(--leaf-color-surface))',
  );
  assert.equal(styles('.leaf-image-viewer__panel').background, 'var(--leaf-color-surface)');
  assert.equal(styles('.leaf-image-viewer__stage').background, 'var(--leaf-color-surface-muted)');
  assert.equal(styles('.leaf-image-viewer__image')['object-fit'], 'contain');
  assert.equal(styles('.leaf-image-viewer__image[data-pending]').position, 'absolute');
  const leaving = styles('.leaf-image-viewer__image[data-leaving]');
  assert.equal(leaving.position, 'absolute');
  assert.equal(leaving.transition, 'opacity var(--leaf-motion-slow)var(--leaf-motion-easing)');
  assert.equal(styles('.leaf-image-viewer__image[data-leaving][aria-hidden=true]').opacity, '0');
  assert.equal(styles('.leaf-image-viewer__thumbnails')['overflow-x'], 'auto');
  assert.equal(styles('.leaf-image-viewer__thumbnails img')['object-fit'], 'cover');
});

test('FileList alternates borderless items with their nearest plain or muted surface', async () => {
  const tokens = await compiledStyles('styles/tokens.scss');
  const plain = tokens('[data-leaf-surface=plain]');
  const muted = tokens('[data-leaf-surface=muted]');
  assert.equal(plain['--leaf-container-surface'], 'var(--leaf-color-surface)');
  assert.equal(muted['--leaf-container-surface'], 'var(--leaf-color-surface-muted)');
  assert.equal(plain['--leaf-container-item-surface'], muted['--leaf-container-surface']);
  assert.equal(muted['--leaf-container-item-surface'], plain['--leaf-container-surface']);
  const styles = await compiledStyles('filelist/filelist.scss');
  const root = styles('.leaf-file-list');
  assert.equal(root['--leaf-file-border'], 'var(--leaf-component-file-list-border-width,0px)');
  assert.equal(
    root['--leaf-file-surface'],
    'var(--leaf-component-file-list-background,var(--leaf-container-item-surface,var(--leaf-color-surface-muted)))',
  );
  assert.equal(
    root['--leaf-file-inset'],
    'var(--leaf-container-surface,var(--leaf-color-surface))',
  );
  assert.equal(styles('.leaf-file-list__icon').color, 'var(--leaf-color-text-muted)');
  for (const part of ['name', 'meta', 'error']) {
    const text = styles(`.leaf-file-list__item[data-progress] .leaf-file-list__${part}`);
    assert.equal(text.width, 'fit-content');
    assert.equal(text['backdrop-filter'], 'blur(6px)');
    assert.equal(text.filter, undefined);
  }
  const progress = styles('.leaf-file-list__progress');
  assert.equal(progress.position, 'absolute');
  assert.equal(progress['pointer-events'], 'none');
  assert.equal(progress.color, 'var(--leaf-color-primary)');
  const exit = styles('.leaf-file-list__progress[aria-hidden=true]');
  assert.equal(exit.opacity, '0');
  assert.match(exit.transition, /color var\(--leaf-motion-fast/);
  assert.match(exit.transition, /opacity var\(--leaf-motion-slow.*var\(--leaf-motion-duration/);
  assert.equal(
    styles('.leaf-file-list__item[data-status=done] .leaf-file-list__progress').color,
    'var(--leaf-color-success)',
  );
  assert.equal(
    styles('.leaf-file-list__item[data-status=error] .leaf-file-list__progress').color,
    'var(--leaf-color-danger)',
  );
  const particles = styles('.leaf-file-list__particles');
  assert.equal(particles.color, 'inherit');
  assert.equal(particles.position, 'absolute');
  assert.equal(
    styles('.leaf-file-list__particles[data-active] + .leaf-file-list__fill').visibility,
    'hidden',
  );
  assert.match(styles('.leaf-file-list__fill').background, /currentcolor/i);
  assert.equal(styles('.leaf-file-list__empty').background, 'var(--leaf-file-surface)');
  const list = styles('.leaf-file-list__items');
  const item = styles('.leaf-file-list__item');
  assert.equal(list.display, 'grid');
  assert.equal(list.gap, 'var(--leaf-component-file-list-gap,var(--leaf-spacing-sm))');
  assert.equal(list.border, undefined);
  assert.equal(item.border, 'var(--leaf-file-border)solid var(--leaf-file-frame)');
  assert.equal(item['border-radius'], 'var(--leaf-file-radius)');
  assert.equal(item.background, 'var(--leaf-file-surface)');
});

test('only plain Cards use the resting shadow by default and both surfaces honor theme overrides', async () => {
  const card = await compiledStyles('card/card.scss');
  const base = card('.leaf-card');
  assert.equal(
    base['box-shadow'],
    'var(--leaf-component-card-shadow,var(--leaf-surface-shadow,var(--leaf-shadow-rest)))',
  );
  assert.equal(base.border, undefined);
  assert.throws(() => card('.leaf-card--bordered'), /missing compiled rule/u);
  assert.throws(() => card('.leaf-card--shadowless'), /missing compiled rule/u);
  assert.throws(() => card('.leaf-card--shadowed'), /missing compiled rule/u);
  const surface = base.background.match(/^var\((--[\w-]+)\)$/u)[1];
  assert.equal(base[surface], 'var(--leaf-component-card-background,var(--leaf-color-surface))');
  const muted = card('.leaf-card--muted');
  assert.equal(muted.border, undefined);
  assert.equal(
    muted['box-shadow'],
    'var(--leaf-component-card-shadow,var(--leaf-surface-shadow,none))',
  );
  assert.equal(
    muted[surface],
    'var(--leaf-component-card-background,var(--leaf-color-surface-muted))',
  );
});

test('Card headings use the text role and footers stay transparent', async () => {
  const card = await compiledStyles('card/card.scss');
  assert.equal(
    card('.leaf-card-title')['--leaf-card-title-color'],
    'var(--leaf-component-card-color,var(--leaf-color-text))',
  );
  assert.equal(card('.leaf-card-title').color, 'var(--leaf-card-title-color)');
  assert.equal(card('.leaf-card__title').color, 'var(--leaf-card-title-color)');
  assert.equal(card('.leaf-card__description')['font-size'], 'var(--leaf-font-size-sm)');
  assert.equal(card('.leaf-card__description')['margin-block-start'], '2px');
  assert.equal(
    card('.leaf-card__footer').background,
    'var(--leaf-component-card-footer-background,transparent)',
  );
  assert.throws(() => card('.leaf-card--selected'), /missing compiled rule/u);
  assert.throws(() => card('.leaf-card--layered'), /missing compiled rule/u);
  assert.throws(
    () => card('.leaf-card--divided > .leaf-card__panel > .leaf-card__footer'),
    /missing compiled rule/u,
  );
});

test('cover-only Cards round the cover as the final content surface', async () => {
  const card = await compiledStyles('card/card.scss');
  const cover = card('.leaf-card__cover');
  assert.equal(cover['border-start-start-radius'], 'inherit');
  assert.equal(cover['border-start-end-radius'], 'inherit');
  assert.equal(cover.overflow, 'hidden');
  assert.equal(cover['border-end-start-radius'], undefined);
  assert.equal(cover['border-end-end-radius'], undefined);
  const finalCover = card('.leaf-card__cover:last-child');
  assert.equal(finalCover['border-end-start-radius'], 'inherit');
  assert.equal(finalCover['border-end-end-radius'], 'inherit');
  assert.equal(card('.leaf-card').overflow, undefined);
  assert.equal(card('.leaf-card__panel').overflow, undefined);
});

test('Cards keep independent section padding fallbacks when header-only tabs or cover precede the body', async () => {
  const card = await compiledStyles('card/card.scss');
  assert.equal(
    card('.leaf-card__body').padding,
    'var(--leaf-card-body-padding,var(--leaf-component-card-padding,var(--leaf-card-body-default-padding)))',
  );
  assert.equal(
    card('.leaf-card__body:not(:last-child)')['--leaf-card-body-default-padding'],
    'var(--leaf-card-padding)var(--leaf-card-padding)min(16px,var(--leaf-card-padding))',
  );
  assert.equal(
    card('.leaf-card__header + .leaf-card__panel > .leaf-card__body:first-child')[
      '--leaf-card-body-default-padding'
    ],
    '0 var(--leaf-card-padding)var(--leaf-card-padding)',
  );
  assert.equal(
    card(
      '.leaf-card__tabs:has(> .leaf-tabs__panels > .leaf-tabs__panel:not([hidden])) + .leaf-card__body',
    )['--leaf-card-body-default-padding'],
    '0 var(--leaf-card-padding)var(--leaf-card-padding)',
  );
  assert.equal(card('.leaf-card__cover + .leaf-card__tabs')['border-start-start-radius'], '0px');
  assert.equal(
    card('.leaf-card__cover + .leaf-card__tabs > .leaf-tabs__header')['border-start-end-radius'],
    '0px',
  );
  assert.equal(
    card('.leaf-card__tabs.leaf-tabs--line > .leaf-tabs__header::before')['border-block-end-color'],
    'var(--leaf-component-card-border-color,var(--leaf-frame-border-color,var(--leaf-card-frame-color)))',
  );
});

test('Modal and Drawer share embedded line tab bars without header or footer section dividers', async () => {
  const modal = await compiledStyles('modal/modal.scss');
  assert.throws(
    () =>
      modal(
        '.leaf-modal--divided:not(.leaf-modal--mini) > .leaf-modal__header:not(.leaf-modal__header--compact)',
      ),
    /missing compiled rule/u,
  );
  assert.throws(
    () => modal('.leaf-modal--tabbed > .leaf-modal__header:not(.leaf-modal__header--compact)'),
    /missing compiled rule/u,
  );
  assert.equal(
    modal(
      '.leaf-modal--tabbed:not([data-header-padding]) > .leaf-modal__header:not(.leaf-modal__header--compact)',
    )['padding-block-end'],
    'var(--leaf-spacing-xs)',
  );
  assert.equal(
    modal('.leaf-dialog-tabs.leaf-tabs--line > .leaf-tabs__header::before')[
      'border-block-end-color'
    ],
    'var(--leaf-dialog-divider)',
  );
  assert.equal(
    modal(
      '.leaf-modal--tabbed.leaf-modal--closable:not(.leaf-modal--headed) > .leaf-dialog-tabs > .leaf-tabs__header',
    )['padding-inline-end'],
    'calc(var(--leaf-dialog-padding-end)+ var(--leaf-dialog-close-clearance))',
  );

  const drawer = await compiledStyles('drawer/drawer.scss');
  assert.throws(
    () =>
      drawer(
        '.leaf-drawer--divided:not(.leaf-drawer--mini) > .leaf-drawer__header:not(.leaf-drawer__header--compact)',
      ),
    /missing compiled rule/u,
  );
  assert.throws(
    () => drawer('.leaf-drawer--tabbed > .leaf-drawer__header:not(.leaf-drawer__header--compact)'),
    /missing compiled rule/u,
  );
  assert.equal(
    drawer(
      '.leaf-drawer--tabbed:not([data-header-padding]) > .leaf-drawer__header:not(.leaf-drawer__header--compact)',
    )['padding-block-end'],
    'var(--leaf-spacing-xs)',
  );
  assert.equal(
    drawer('.leaf-dialog-tabs.leaf-tabs--line > .leaf-tabs__header::before')[
      'border-block-end-color'
    ],
    'var(--leaf-dialog-divider)',
  );
  assert.equal(
    drawer(
      '.leaf-drawer--tabbed.leaf-drawer--closable:not(.leaf-drawer--headed) > .leaf-dialog-tabs > .leaf-tabs__header',
    )['padding-inline-end'],
    'calc(var(--leaf-dialog-padding-end)+ var(--leaf-dialog-close-clearance))',
  );
  assert.equal(
    drawer(
      '.leaf-drawer--swipeable.leaf-drawer--placement-bottom.leaf-drawer--tabbed:not(.leaf-drawer--headed) > .leaf-dialog-tabs > .leaf-tabs__header',
    )['padding-block-start'],
    '24px',
  );
});

test('every local custom property has a consumer in its component source', async () => {
  const sources = await readTargets();
  const external = new Map(
    EXTERNAL_CUSTOM_PROPERTY_CONSUMERS.map((entry) => [
      exceptionKey({ file: entry.file, expression: entry.variable }),
      entry,
    ]),
  );

  for (const [file, source] of sources) {
    if (!file.endsWith('.scss')) continue;
    const clean = stripComments(source);
    const declarations = new Set(
      [...clean.matchAll(/^\s*(--leaf-[a-z0-9-]+)\s*:/gimu)].map((match) => match[1]),
    );
    for (const variable of declarations) {
      const key = exceptionKey({ file, expression: variable });
      const externalConsumer = external.get(key);
      if (externalConsumer) {
        const consumer = await fs.readFile(
          path.join(PACKAGE_ROOT, 'src', externalConsumer.consumer),
          'utf8',
        );
        assert.match(
          consumer,
          new RegExp(`var\\(\\s*${variable.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}\\s*[,)]`, 'u'),
          externalConsumer.reason,
        );
        external.delete(key);
      } else {
        assert.match(
          clean,
          new RegExp(`var\\(\\s*${variable.replace(/[.*+?^${}()|[\]\\]/gu, '\\$&')}\\s*[,)]`, 'u'),
          `${file} declares ${variable} but never consumes it.`,
        );
      }
    }
  }
  assert.deepEqual(
    [...external.keys()],
    [],
    'Every external custom-property consumer must be used.',
  );
});

test('select hides input carets when readonly or closed', async () => {
  const select = await compiledStyles('select/select.scss');
  const readonlyInput = select('.leaf-select__input:read-only');
  assert.equal(readonlyInput.cursor, 'pointer');
  assert.equal(readonlyInput['caret-color'], 'transparent');
  assert.equal(readonlyInput['user-select'], 'none');
  const closedInput = select('.leaf-select:not([data-open]) .leaf-select__input');
  assert.equal(closedInput['caret-color'], 'transparent');
});

test('Collapse uses BoardUI accordion default divided and separated card tokens and indicator rotations', async () => {
  const collapse = await compiledStyles('collapse/collapse.scss');
  const root = collapse('.leaf-collapse');
  assert.equal(root['--leaf-collapse-radius'], 'var(--leaf-radius-md)');
  assert.equal(root['--leaf-collapse-title-size'], 'var(--leaf-font-size-lg)');
  assert.equal(root['--leaf-collapse-body-size'], 'var(--leaf-font-size)');
  assert.equal(root['--leaf-collapse-icon-size'], '20px');
  assert.equal(root['--leaf-collapse-padding-block'], '16px');
  assert.equal(root['--leaf-collapse-padding-inline'], '16px');

  assert.equal(
    collapse('.leaf-collapse--default').background,
    'var(--leaf-component-collapse-background,transparent)',
  );
  assert.equal(
    collapse('.leaf-collapse--default .leaf-collapse__item + .leaf-collapse__item')['border-top'],
    '1px solid var(--leaf-color-divider)',
  );
  assert.equal(
    collapse('.leaf-collapse--default.leaf-collapse--bordered')['border-radius'],
    'var(--leaf-component-collapse-radius,var(--leaf-collapse-radius))',
  );
  assert.equal(
    collapse('.leaf-collapse--default.leaf-collapse--bordered')['box-shadow'],
    'var(--leaf-component-collapse-shadow,var(--leaf-surface-shadow,var(--leaf-shadow-rest)))',
  );

  const separated = collapse('.leaf-collapse--separated');
  assert.equal(separated.gap, '8px');
  assert.equal(separated.background, 'transparent');
  const separatedItem = collapse('.leaf-collapse--separated .leaf-collapse__item');
  assert.equal(
    separatedItem['border-radius'],
    'var(--leaf-component-collapse-radius,var(--leaf-collapse-radius))',
  );
  assert.equal(
    separatedItem.background,
    'var(--leaf-component-collapse-background,var(--leaf-color-surface))',
  );
  assert.equal(
    collapse('.leaf-collapse--separated.leaf-collapse--bordered .leaf-collapse__item')[
      'box-shadow'
    ],
    'var(--leaf-component-collapse-shadow,var(--leaf-surface-shadow,var(--leaf-shadow-rest)))',
  );

  const sm = collapse('.leaf-collapse--sm');
  assert.equal(sm['--leaf-collapse-radius'], 'var(--leaf-control-radius-lg)');
  assert.equal(sm['--leaf-collapse-padding-block'], '12px');
  assert.equal(sm['--leaf-collapse-padding-inline'], '12px');
  assert.equal(sm['--leaf-collapse-icon-size'], '18px');

  const lg = collapse('.leaf-collapse--lg');
  assert.equal(lg['--leaf-collapse-radius'], 'var(--leaf-radius-lg)');
  assert.equal(lg['--leaf-collapse-padding-block'], '20px');
  assert.equal(lg['--leaf-collapse-padding-inline'], '20px');
  assert.equal(lg['--leaf-collapse-icon-size'], '20px');

  assert.equal(
    collapse('.leaf-collapse__item[data-open=true] .leaf-collapse__indicator').transform,
    'rotate(180deg)',
  );
  assert.equal(
    collapse(
      '.leaf-collapse--indicator-plus .leaf-collapse__item[data-open=true] .leaf-collapse__indicator',
    ).transform,
    'rotate(45deg)',
  );
});
