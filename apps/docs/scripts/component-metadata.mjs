export const additions = [
  [
    'Flex',
    '弹性布局',
    'flex',
    '布局',
    'Layout',
    '控制内容方向、对齐、间距与换行。',
    'Control direction, alignment, spacing and wrapping.',
    'FlexBasic',
    'FlexAlignment',
    '方向与对齐',
    'Direction and alignment',
  ],
  [
    'List',
    '列表',
    'list',
    '数据展示',
    'Data display',
    '展示连续的内容和操作。',
    'Present a collection of content and actions.',
    'ListBasic',
    'ListStates',
    '加载与空态',
    'Loading and empty states',
  ],
  [
    'Splitter',
    '分割面板',
    'splitter',
    '布局',
    'Layout',
    '调整工作区面板的大小。',
    'Resize panels in a workspace.',
    'SplitterBasic',
    'SplitterVertical',
    '上下布局',
    'Vertical panels',
  ],
];

export const updatedPages = new Set([
  'image',
  'button',
  'button-group',
  'link-button',
  'popconfirm',
  'alert',
  'result',
  'card',
  'checkbox',
  'radio',
  'confirm',
  'scrollbar',
  'table',
  'auto-complete',
  'select',
  'tree',
  'tree-select',
  'cascader',
  'date-picker',
  'date-time-picker',
  'date-range-picker',
  'time-picker',
  'time-range-picker',
  'form',
  'input-number',
  'upload',
  'file-list',
  'modal',
  'drawer',
  'dropdown',
  'menu',
  'tabs',
  'breadcrumb',
  'pagination',
  'steps',
  'slider',
  'color-picker',
  'progress',
  'config-provider',
  'guide/theming',
  'api/popup-options',
  'api/component-defaults',
  'api/theme-tokens',
]);

export function documentationPage(entry, availablePages) {
  const reference = {
    LeafComponentDefaults: 'api/component-defaults',
    LeafThemeTokens: 'api/theme-tokens',
    LeafComponentTokens: 'api/theme-tokens',
    LeafComponentStateTokens: 'api/theme-tokens',
    LeafThemeStyle: 'api/theme-tokens',
    PopupOptions: 'api/popup-options',
    LeafTranslation: 'api/translations',
    LeafTranslations: 'api/translations',
  }[entry.name];
  // Historical snapshots keep their original pages when separate references do not exist.
  if (reference && (!availablePages || availablePages.has(reference))) return reference;
  if (
    entry.module === './theme' ||
    entry.module === './shared/types' ||
    entry.module === './shared/choice-columns'
  )
    return 'guide/theming';
  if (entry.module === './shared/floating') return 'guide/control-contracts';
  if (entry.module === './shared/dialog') return 'components/modal';
  if (entry.module === './shared/date-format') return 'components/date-picker';
  if (entry.module === './shared/time')
    return availablePages?.has('components/time-picker')
      ? 'components/time-picker'
      : 'components/date-picker';
  const module = entry.module.split('/').filter(Boolean)[1];
  const names = {
    autocomplete: 'auto-complete',
    buttongroup: 'button-group',
    colorpicker: 'color-picker',
    datepicker: 'date-picker',
    daterangepicker: 'date-range-picker',
    datetimepicker: 'date-time-picker',
    filelist: 'file-list',
    inputnumber: 'input-number',
    inputotp: 'input-otp',
    linkbutton: 'link-button',
    loadingbar: 'loading-bar',
    timepicker: availablePages?.has('components/time-picker') ? 'time-picker' : 'date-picker',
    timerangepicker: availablePages?.has('components/time-range-picker')
      ? 'time-range-picker'
      : 'date-range-picker',
    treeselect: 'tree-select',
    virtuallist: 'virtual-list',
  };
  return `components/${names[module] ?? module}`;
}
