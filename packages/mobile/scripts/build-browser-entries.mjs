import { mkdir, readdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { compileStringAsync } from 'sass-embedded';

const root = path.resolve(import.meta.dirname, '..');
const source = path.join(root, 'src');
const manifest = JSON.parse(await readFile(path.join(root, 'package.json'), 'utf8'));

const components = [
  ...new Set(
    Object.values(manifest.exports)
      .map((entry) => entry?.import?.default?.match(/^\.\/dist\/esm\/([^/]+)\/index\.js$/u)?.[1])
      .filter(Boolean),
  ),
];

const styled = new Set();
for (const directory of await readdir(source, { withFileTypes: true })) {
  if (!directory.isDirectory()) continue;
  const name = directory.name;
  try {
    if ((await stat(path.join(source, name, `${name}.scss`))).isFile()) styled.add(name);
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

const sassOptions = {
  style: 'compressed',
  loadPaths: [source],
};

// 清理旧的 CJS 产物目录（已转为纯 ESM 分发）
await rm(path.join(root, 'dist/cjs'), { recursive: true, force: true });

const sharedStyles = path.join(root, 'dist/esm/styles');
const componentStyles = path.join(sharedStyles, 'components');
await rm(componentStyles, { recursive: true, force: true });
await mkdir(componentStyles, { recursive: true });

// 编译 foundation（仅 tokens）与共享 backdrop 切片及各独立组件切片
const foundation = await compileStringAsync("@use 'styles/tokens';", sassOptions);
await writeFile(path.join(sharedStyles, 'foundation.css'), foundation.css);

const backdropCss = await compileStringAsync("@use 'shared/backdrop';", sassOptions);
await writeFile(path.join(componentStyles, 'shared-backdrop.css'), backdropCss.css);

for (const name of styled) {
  const compiled = await compileStringAsync(`@use '${name}/${name}';`, sassOptions);
  await writeFile(path.join(componentStyles, `${name}.css`), compiled.css);
}

// 遍历 ESM 模块依赖图，自动生成按需浏览器入口与轻量 ./<component>/style.css 组合文件
const esm = path.join(root, 'dist/esm');
const graph = new Map();
async function dependencies(file) {
  if (graph.has(file)) return graph.get(file);
  const code = await readFile(file, 'utf8');
  const modules = [...code.matchAll(/(?:\bfrom\s*|\bimport\s*\(\s*)['"](\.[^'"]+)['"]/g)].map(
    (match) => path.resolve(path.dirname(file), match[1]),
  );
  graph.set(file, modules);
  return modules;
}

async function slicesFor(name) {
  const visited = new Set();
  const slices = new Set();
  const pending = [path.join(esm, name, 'index.js')];
  for (const file of pending) {
    if (visited.has(file)) continue;
    visited.add(file);
    const folder = path.relative(esm, file).split(path.sep)[0];
    if (styled.has(folder)) slices.add(folder);
    if (file === path.join(esm, 'shared/backdrop.js')) slices.add('shared-backdrop');
    for (const dependency of await dependencies(file)) pending.push(dependency);
  }
  return [...slices].sort((a, b) => {
    if (a === name) return 1;
    if (b === name) return -1;
    const aShared = a.startsWith('shared-') ? 0 : 1;
    const bShared = b.startsWith('shared-') ? 0 : 1;
    return aShared - bShared || a.localeCompare(b);
  });
}

for (const name of components) {
  const slices = await slicesFor(name);
  const lines = [
    "@import './foundation.css';",
    ...slices.map((slice) => `@import './components/${slice}.css';`),
  ];
  await writeFile(path.join(sharedStyles, `${name}.css`), `${lines.join('\n')}\n`);
}

// 生成 dist/esm/browser/ 自动样式模块图（同步调整 source map 映射与插入行）
const browser = path.join(esm, 'browser');
const modulesDir = path.join(browser, 'modules');
await rm(browser, { recursive: true, force: true });
await mkdir(modulesDir, { recursive: true });

const files = (await readdir(esm, { recursive: true })).filter(
  (file) => file.endsWith('.js') && file.split(path.sep)[0] !== 'browser',
);

for (const file of files) {
  const originalFile = path.join(esm, file);
  const destination = path.join(modulesDir, file);
  const relative = file.replaceAll(path.sep, '/');
  const folder = relative.split('/')[0];
  let owner = relative === 'shared/backdrop.js' ? 'shared-backdrop' : null;
  if (styled.has(folder) && !relative.endsWith('/index.js')) {
    try {
      const tsx = relative.replace(/\.js$/, '.tsx');
      if ((await stat(path.join(source, tsx))).isFile()) owner = folder;
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
  const original = await readFile(originalFile, 'utf8');
  const prefix = original.match(/^(?:(?:"use (?:client|strict)"|'use (?:client|strict)');\s*)*/)[0];
  const insertedLines = [];
  let outputCode = original;
  if (owner) {
    const toImport = (sheet) =>
      `import '${path.relative(path.dirname(destination), sheet).replaceAll(path.sep, '/')}';`;
    const prefixLine = prefix.split('\n').length - 1;
    const codeLines = original.split('\n');
    let componentLine = prefixLine;
    for (let index = prefixLine; index < codeLines.length; index++) {
      const line = codeLines[index];
      if (/^\s*import\b/.test(line)) {
        componentLine = index + 1;
        continue;
      }
      if (/^\s*(?:\/\/.*)?$/.test(line)) continue;
      break;
    }
    const foundationStatement = toImport(path.join(sharedStyles, 'foundation.css'));
    const componentStatement = toImport(path.join(componentStyles, `${owner}.css`));
    codeLines.splice(componentLine, 0, componentStatement);
    codeLines.splice(prefixLine, 0, foundationStatement);
    insertedLines.push(componentLine, prefixLine);
    outputCode = codeLines.join('\n');
  }
  await mkdir(path.dirname(destination), { recursive: true });
  await writeFile(destination, outputCode);
  try {
    const map = JSON.parse(await readFile(`${originalFile}.map`, 'utf8'));
    map.sources = map.sources.map((entry) =>
      /^[a-z][\w+.-]*:/i.test(entry)
        ? entry
        : path
            .relative(path.dirname(destination), path.resolve(path.dirname(originalFile), entry))
            .replaceAll(path.sep, '/'),
    );
    if (insertedLines.length) {
      const mappingLines = map.mappings.split(';');
      for (const lineIndex of insertedLines) mappingLines.splice(lineIndex, 0, '');
      map.mappings = mappingLines.join(';');
    }
    await writeFile(`${destination}.map`, JSON.stringify(map));
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
}

for (const name of components) {
  await writeFile(
    path.join(browser, `${name}.js`),
    `"use client";\nexport * from './modules/${name}/index.js';\n`,
  );
}
await writeFile(
  path.join(browser, 'index.js'),
  `"use client";\nexport * from './modules/index.js';\n`,
);
console.log(
  `Built ${components.length} mobile automatic ESM browser style entries and component style slices.`,
);
