import assert from 'node:assert/strict';
import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, '.quality/style-entries');
const require = createRequire(import.meta.url);
const rslibRequire = createRequire(require.resolve('@rslib/core'));
const { rspack } = rslibRequire('@rspack/core');
const { build: viteBuild } = await import(pathToFileURL(require.resolve('vite')));
const external = ['react', 'react-dom', 'react/jsx-runtime', 'react/jsx-dev-runtime'];
const cases = {
  button: {
    names: ['Button'],
    include: ['button'],
    exclude: ['input', 'dropdown', 'table', 'modal'],
  },
  fields: {
    names: ['Button', 'Input'],
    include: ['button', 'input'],
    exclude: ['table', 'modal', 'select'],
  },
  menuGroup: {
    names: ['MenuGroup'],
    subpath: '/menu',
    include: ['menu'],
    exclude: ['input', 'table', 'modal'],
  },
  table: {
    names: ['Table'],
    include: ['table', 'scrollbar', 'loading', 'result', 'checkbox', 'pagination'],
    exclude: ['color-picker', 'date-picker', 'popover'],
  },
  date: {
    names: ['DatePicker'],
    include: ['date-picker', 'calendar', 'time-picker', 'scrollbar'],
    exclude: ['table', 'color-picker'],
  },
  dateRangeSubpath: {
    names: ['DateRangePicker'],
    subpath: '/date-range-picker',
    include: ['date-picker', 'calendar', 'time-picker', 'tabs', 'scrollbar'],
    exclude: ['table', 'color-picker'],
  },
  colorSubpath: {
    names: ['ColorPicker'],
    subpath: '/color-picker',
    include: ['color-picker', 'input', 'tabs', 'scrollbar'],
    exclude: ['table', 'date-picker'],
  },
  card: {
    names: ['Card'],
    include: ['card', 'skeleton', 'tabs', 'scrollbar'],
    exclude: ['table', 'input', 'color-picker'],
  },
  cardSubpath: {
    names: ['Card'],
    subpath: '/card',
    include: ['card', 'skeleton', 'tabs', 'scrollbar'],
    exclude: ['table', 'input', 'color-picker'],
  },
  cardTitle: {
    names: ['CardTitle'],
    include: ['card-title'],
    exclude: ['skeleton', 'tabs', 'table', 'input', 'color-picker'],
  },
  cardTitleSubpath: {
    names: ['CardTitle'],
    subpath: '/card',
    include: ['card-title'],
    exclude: ['skeleton', 'tabs', 'table', 'input', 'color-picker'],
  },
  config: {
    names: ['ConfigProvider'],
    include: ['message', 'confirm', 'notification', 'loading-bar'],
    exclude: ['table', 'color-picker'],
  },
  message: {
    names: ['MessageProvider', 'useMessage'],
    subpath: '/message',
    include: ['message', 'alert'],
    exclude: ['table', 'modal', 'notification', 'loading-bar'],
  },
  helper: { names: ['colorContrast'], include: [], exclude: ['button', 'input', 'modal', 'table'] },
  unused: {
    names: ['Button'],
    unused: true,
    include: [],
    exclude: ['button', 'input', 'modal', 'table'],
  },
  lazy: {
    names: ['Button'],
    lazy: true,
    include: ['button'],
    exclude: ['dropdown', 'input', 'table', 'modal'],
  },
  subpath: {
    names: ['Button'],
    subpath: '/button',
    include: ['button'],
    exclude: ['dropdown', 'input', 'table', 'modal'],
  },
  base: {
    names: ['Button'],
    base: true,
    include: ['button', 'message', 'confirm', 'notification', 'loading-bar'],
    exclude: ['table', 'color-picker'],
  },
};

async function readOutputs(directory) {
  const files = await readdir(directory, { recursive: true });
  const css = await Promise.all(
    files
      .filter((file) => file.endsWith('.css'))
      .map((file) => readFile(path.join(directory, file), 'utf8')),
  );
  return css.join('\n');
}

const report = [];
const previewBoundaries = [];
for (const engine of ['rspack', 'vite']) {
  const styles = new Map();
  for (const [name, fixture] of Object.entries(cases)) {
    const directory = path.join(output, engine, name);
    await mkdir(directory, { recursive: true });
    const source = path.join(directory, 'entry.js');
    if (fixture.lazy) {
      await writeFile(
        path.join(directory, 'lazy.js'),
        "export { Button } from '@ifhover/leaf-ui';\n",
      );
      await writeFile(source, "globalThis.loadLeafButton = () => import('./lazy.js');\n");
    } else {
      await writeFile(
        source,
        `import { ${fixture.names.join(', ')} } from '@ifhover/leaf-ui${fixture.subpath ?? ''}';\n` +
          (fixture.base ? "import '@ifhover/leaf-ui/styles.css';\n" : '') +
          (fixture.unused
            ? "console.log('Unused component');\n"
            : `globalThis.leafComponents = { ${fixture.names.join(', ')} };\n`),
      );
    }
    const destination = path.join(directory, 'dist');
    let initialAssets = [];
    assert.ok(
      destination.startsWith(`${output}${path.sep}`),
      'Only clean fixture output inside .quality',
    );
    if (engine === 'rspack') {
      const compiler = rspack({
        mode: 'production',
        context: root,
        entry: source,
        output: { path: destination, clean: true },
        externals: Object.fromEntries(external.map((name) => [name, `commonjs ${name}`])),
        experiments: { css: true },
        module: { rules: [{ test: /\.css$/, type: 'css' }] },
        stats: 'errors-only',
      });
      await new Promise((resolve, reject) =>
        compiler.run((error, stats) =>
          compiler.close((closeError) => {
            if (error || closeError || stats?.hasErrors())
              reject(error || closeError || new Error(stats.toString()));
            else {
              if (name === 'config') {
                const entrypoints = stats.toJson({ all: false, entrypoints: true }).entrypoints;
                initialAssets = entrypoints.main.assets.map((asset) => asset.name);
              }
              resolve();
            }
          }),
        ),
      );
    } else {
      await viteBuild({
        configFile: false,
        root,
        logLevel: 'error',
        build: {
          outDir: destination,
          emptyOutDir: true,
          manifest: name === 'config',
          rollupOptions: { input: source, external },
        },
      });
      if (name === 'config') {
        const manifest = JSON.parse(
          await readFile(path.join(destination, '.vite/manifest.json'), 'utf8'),
        );
        const visited = new Set();
        const visit = (key) => {
          if (visited.has(key)) return;
          visited.add(key);
          const chunk = manifest[key];
          assert.ok(chunk, `Vite initial chunk ${key} exists`);
          initialAssets.push(chunk.file, ...(chunk.css ?? []));
          for (const imported of chunk.imports ?? []) visit(imported);
        };
        for (const [key, chunk] of Object.entries(manifest)) if (chunk.isEntry) visit(key);
      }
    }
    const css = await readOutputs(destination);
    if (name === 'config') {
      assert.ok(initialAssets.length, `${engine}: ConfigProvider has initial output assets`);
      const initial = await Promise.all(
        [...new Set(initialAssets)].map(async (file) => ({
          file,
          code: await readFile(path.join(destination, file), 'utf8'),
        })),
      );
      const initialCss = initial
        .filter(({ file }) => file.endsWith('.css'))
        .map(({ code }) => code)
        .join('\n');
      const initialJs = initial
        .filter(({ file }) => file.endsWith('.js'))
        .map(({ code }) => code)
        .join('\n');
      assert.doesNotMatch(
        initialCss,
        /\.leaf-image(?:\b|__|-)/,
        `${engine}: idle ConfigProvider excludes image preview CSS`,
      );
      assert.doesNotMatch(
        initialJs,
        /leaf-image-viewer__/,
        `${engine}: idle ConfigProvider excludes image controls and viewer code`,
      );
      assert.match(
        css,
        /\.leaf-image-viewer__/,
        `${engine}: requested preview retains lazy viewer CSS`,
      );
      assert.match(
        css,
        /\.leaf-image-viewer__stage/,
        `${engine}: requested preview retains the self-contained viewer stage`,
      );
      const deferred = await Promise.all(
        (await readdir(destination, { recursive: true }))
          .map((file) => file.replaceAll(path.sep, '/'))
          .filter((file) => /\.(?:js|css)$/.test(file) && !initialAssets.includes(file))
          .map(async (file) => ({
            file,
            code: await readFile(path.join(destination, file), 'utf8'),
          })),
      );
      const sizes = (assets) =>
        assets.map(({ file, code }) => ({
          file,
          bytes: Buffer.byteLength(code),
          gzip: gzipSync(code, { level: 9 }).length,
        }));
      previewBoundaries.push({ engine, initial: sizes(initial), deferred: sizes(deferred) });
    }
    if (fixture.include.length) {
      assert.match(
        css,
        /--leaf-control-height:\s*36px/,
        `${engine} ${name} includes theme defaults`,
      );
      assert.ok(css.includes('.leaf-floating'), `${engine} ${name} includes shared popup styles`);
    } else {
      assert.doesNotMatch(
        css,
        /--leaf-control-height/,
        `${engine} ${name} has no unused theme CSS`,
      );
    }
    for (const selector of fixture.include)
      assert.ok(css.includes(`.leaf-${selector}`), `${engine} ${name} includes ${selector}`);
    for (const selector of fixture.exclude)
      assert.ok(
        !new RegExp(`\\.leaf-${selector}\\s*\\{`).test(css),
        `${engine} ${name} excludes ${selector}`,
      );
    if (name === 'table') {
      const baseCellIndex = css.indexOf('.leaf-table__cell');
      const utilityCellIndex = css.indexOf('.leaf-table__utility');
      assert.ok(
        baseCellIndex >= 0 && utilityCellIndex > baseCellIndex,
        `${engine} table orders base Table cell rules before utility column rules`,
      );
    }
    styles.set(name, css);
    report.push({ engine, fixture: name, cssBytes: Buffer.byteLength(css) });
  }
  assert.equal(
    styles.get('button').trim(),
    styles.get('subpath').trim(),
    `${engine}: root and subpath Button CSS must match`,
  );
  assert.equal(
    styles.get('base').match(/--leaf-control-height:/g)?.length,
    styles.get('button').match(/--leaf-control-height:/g)?.length,
    `${engine}: an explicit legacy stylesheet must not duplicate the shared foundation`,
  );
  // 校验默认组件自动带入思源黑体规则，多组件自动导入共享同一份字体且未用样式的入口不引入字体
  assert.ok(
    styles.get('button').includes('@font-face') &&
      styles.get('button').includes('Noto Sans SC Variable'),
    `${engine}: button automatically loads built-in Noto Sans SC font rules`,
  );
  const buttonFontFaceCount = styles.get('button').match(/@font-face/g)?.length ?? 0;
  assert.ok(buttonFontFaceCount > 0, `${engine}: button emits @font-face rules`);
  for (const multiFixture of ['fields', 'table', 'config']) {
    const multiCount = styles.get(multiFixture).match(/@font-face/g)?.length ?? 0;
    assert.equal(
      multiCount,
      buttonFontFaceCount,
      `${engine}: ${multiFixture} deduplicates built-in @font-face rules`,
    );
  }
  for (const emptyFixture of ['helper', 'unused']) {
    assert.equal(styles.get(emptyFixture), '', `${engine}: ${emptyFixture} emits no CSS or fonts`);
  }
  const baseFontFaceCount = styles.get('base').match(/@font-face/g)?.length ?? 0;
  assert.ok(baseFontFaceCount > 0, `${engine}: base stylesheet emits @font-face rules`);
  if (engine === 'rspack') {
    assert.equal(
      baseFontFaceCount,
      buttonFontFaceCount,
      'rspack: an explicit legacy stylesheet must not duplicate @font-face rules',
    );
  } else {
    // Vite 的 postcss-import 会独立展开兼容旧入口 base.css 中的 @import，且 esbuild CSS 压缩器不合并 @font-face，
    // 但生成的 .woff2 静态字体资源按内容哈希去重，二进制产物数量与单组件自动入口完全一致
    const countWoff2 = async (fixtureName) =>
      (await readdir(path.join(output, engine, fixtureName, 'dist'), { recursive: true })).filter(
        (file) => file.endsWith('.woff2'),
      ).length;
    const [baseWoff2Count, buttonWoff2Count] = await Promise.all([
      countWoff2('base'),
      countWoff2('button'),
    ]);
    assert.ok(buttonWoff2Count > 0, 'vite: button emits woff2 font assets');
    assert.equal(
      baseWoff2Count,
      buttonWoff2Count,
      'vite: base fixture deduplicates emitted woff2 font assets',
    );
  }
}
await writeFile(path.join(output, 'report.json'), `${JSON.stringify(report, null, 2)}\n`);
await writeFile(
  path.join(output, 'image-preview-boundary.json'),
  `${JSON.stringify(previewBoundaries, null, 2)}\n`,
);
console.table(report);
console.log(
  'Root named imports retain only used implementation styles in Rspack and Vite production builds.',
);
