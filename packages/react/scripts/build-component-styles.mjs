import { mkdir, readdir, readFile, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'src');
const esm = path.join(root, 'dist/esm');
const output = path.join(esm, 'styles');
const componentStylesDir = path.join(output, 'components');

const availableSlices = new Set(
  (await readdir(componentStylesDir))
    .filter((file) => file.endsWith('.css'))
    .map((file) => file.slice(0, -4)),
);

// 显式视觉依赖补充，确保通过 ./<component>/style.css 手动管理 CSS 时样式完整
const explicitDependencies = {
  inputnumber: ['input'],
  autocomplete: ['input', 'select'],
  datepicker: ['timepicker', 'shared-calendar'],
  datetimepicker: ['datepicker', 'timepicker', 'shared-calendar'],
  daterangepicker: ['datepicker', 'timepicker', 'timerangepicker', 'tabs', 'shared-calendar'],
  timepicker: ['datepicker'],
  timerangepicker: ['datepicker', 'timepicker'],
  treeselect: ['select', 'tree'],
  tree: ['checkbox', 'result'],
  slider: ['tooltip'],
  cascader: ['input', 'checkbox', 'scrollbar'],
  colorpicker: ['input', 'inputnumber', 'slider', 'tooltip', 'tabs'],
  form: [],
  modal: ['scrollbar', 'tabs', 'shared-dialog-sections'],
  confirm: ['modal', 'alert'],
  drawer: ['modal', 'tabs', 'shared-dialog-sections'],
  message: ['alert'],
  notification: ['alert'],
  filelist: ['image', 'modal'],
  upload: ['filelist'],
  transfer: ['checkbox', 'input', 'pagination', 'virtuallist'],
  pagination: ['select', 'inputnumber'],
  table: [
    'button',
    'loading',
    'result',
    'scrollbar',
    'checkbox',
    'radio',
    'pagination',
    'popover',
    'input',
  ],
  virtuallist: ['result', 'scrollbar'],
  configprovider: ['message', 'confirm', 'notification', 'loadingbar', 'image'],
  'config-provider': ['message', 'confirm', 'notification', 'loadingbar', 'image'],
  tag: ['checkbox'],
  inputotp: ['input'],
  popover: [],
  popconfirm: ['popover', 'alert'],
  tabs: ['dropdown'],
  menu: ['dropdown', 'tooltip'],
  card: ['skeleton', 'tabs'],
};

const graph = new Map();
async function dependenciesOf(file) {
  if (graph.has(file)) return graph.get(file);
  const code = await readFile(file, 'utf8');
  const modules = [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.[^'"]+)['"]/g)].map(
    (match) => path.resolve(path.dirname(file), match[1]),
  );
  graph.set(file, modules);
  return modules;
}

async function slicesFromGraph(name) {
  const visited = new Set();
  const slices = new Set();
  const entry = path.join(esm, name, 'index.js');
  try {
    if (!(await stat(entry)).isFile()) return slices;
  } catch (error) {
    if (error.code === 'ENOENT') return slices;
    throw error;
  }
  const pending = [entry];
  for (const file of pending) {
    if (visited.has(file)) continue;
    visited.add(file);
    const folder = path.relative(esm, file).split(path.sep)[0];
    if (availableSlices.has(folder)) {
      if (folder === 'modal' || folder === 'drawer') slices.add('shared-dialog-sections');
      slices.add(folder);
    }
    if (file === path.join(esm, 'shared/calendar.js')) slices.add('shared-calendar');
    if (file === path.join(esm, 'shared/clear-button.js')) slices.add('shared-clear');
    if (file === path.join(esm, 'shared/selection-content.js')) slices.add('shared-selection');
    if (file === path.join(esm, 'shared/date-input.js')) slices.add('datepicker');
    for (const dependency of await dependenciesOf(file)) pending.push(dependency);
  }
  return slices;
}

const resolveExplicit = (name, visited = new Set()) => {
  if (visited.has(name)) return visited;
  visited.add(name);
  for (const dependency of explicitDependencies[name] ?? []) resolveExplicit(dependency, visited);
  return visited;
};

const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));
const directories = [
  ...new Set(
    Object.values(manifest.exports)
      .filter((entry) => entry?.import?.default)
      .map((entry) => entry.import.default.match(/^\.\/dist\/esm\/([^/]+)\/index\.js$/u)?.[1])
      .filter(Boolean),
  ),
];

const hasOwnStyle = async (name) => {
  try {
    return (await stat(path.join(source, name, `${name}.scss`))).isFile();
  } catch {
    return false;
  }
};

await mkdir(output, { recursive: true });
let count = 0;
for (const name of directories) {
  // 复用到已编译的 foundation.css 与 components/*.css 切片，避免将 61 份独立入口重复全量编译进发布包
  const slices = new Set(['button', 'scrollbar']);
  for (const slice of await slicesFromGraph(name)) slices.add(slice);
  for (const dep of resolveExplicit(name)) {
    if (availableSlices.has(dep)) slices.add(dep);
    if (dep === 'modal' || dep === 'drawer') slices.add('shared-dialog-sections');
    for (const transitive of await slicesFromGraph(dep)) slices.add(transitive);
  }
  if ((await hasOwnStyle(name)) && availableSlices.has(name)) slices.add(name);

  // 保持稳定的层叠顺序：共享切片 -> 依赖组件 -> 当前组件自身
  const ordered = [...slices]
    .filter((slice) => availableSlices.has(slice))
    .sort((a, b) => {
      if (a === name) return 1;
      if (b === name) return -1;
      const aShared = a.startsWith('shared-') ? 0 : 1;
      const bShared = b.startsWith('shared-') ? 0 : 1;
      return aShared - bShared || a.localeCompare(b);
    });

  const lines = [
    "@import './foundation.css';",
    ...ordered.map((slice) => `@import './components/${slice}.css';`),
  ];
  await writeFile(path.join(output, `${name}.css`), `${lines.join('\n')}\n`);
  count++;
}
console.log(`Built ${count} lightweight @import component style entries.`);
