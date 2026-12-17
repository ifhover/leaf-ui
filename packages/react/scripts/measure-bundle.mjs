import assert from 'node:assert/strict';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { gzipSync } from 'node:zlib';
import { build } from 'esbuild';

const root = path.resolve(import.meta.dirname, '..');
const output = path.join(root, '.quality/bundles');
await mkdir(output, { recursive: true });
const cases = {
  base: `import '@ifhover/leaf-ui/styles.css'; export const baseStyles = true;`,
  button: `import { Button } from '@ifhover/leaf-ui/button'; export { Button };`,
  table: `export { Table } from '@ifhover/leaf-ui/table';`,
  form: `export { ConfigProvider } from '@ifhover/leaf-ui/config-provider'; export { Form, FormField } from '@ifhover/leaf-ui/form'; export { Input } from '@ifhover/leaf-ui/input'; export { InputNumber } from '@ifhover/leaf-ui/input-number'; export { Select } from '@ifhover/leaf-ui/select'; export { DatePicker } from '@ifhover/leaf-ui/date-picker'; export { CheckboxGroup } from '@ifhover/leaf-ui/checkbox'; export { Button } from '@ifhover/leaf-ui/button';`,
  all: `export * from '@ifhover/leaf-ui';`,
};
async function measureCssEntry(contents, outfile) {
  const result = await build({
    stdin: { contents, resolveDir: root, sourcefile: `${outfile}.tsx` },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2020',
    loader: { '.woff2': 'file' },
    outfile,
    write: false,
  });
  const cssFile = result.outputFiles.find((file) => file.path.endsWith('.css'));
  assert.ok(cssFile, `${outfile}: 应生成压缩后的 CSS 产物`);
  return {
    bytes: cssFile.contents.length,
    gzip: gzipSync(cssFile.contents, { level: 9 }).length,
  };
}

// 单独测量可选思源黑体分片 CSS 与默认 foundation（不含字体）的打包 gzip 体积，防止内置字体回流到默认入口
const fontsCss = await measureCssEntry("import '@ifhover/leaf-ui/fonts.css';", 'fonts-css.js');
const fontsCssGzip = fontsCss.gzip;
assert.ok(fontsCssGzip < 35 * 1024, '可选思源黑体 CSS 体积超出 35 KiB gzip 上限');
const foundationResult = await measureCssEntry(
  "import './dist/esm/styles/foundation.css';",
  'foundation-css.js',
);
const foundationGzip = foundationResult.gzip;
assert.ok(foundationGzip < 5 * 1024, 'foundation.css 不应自动包含内置字体（应小于 5 KiB gzip）');

const report = {
  node: process.version,
  includes: 'Leaf UI and transitive runtime dependencies; React/ReactDOM external',
  fontsCss,
  foundationCss: foundationResult,
  cases: {},
};
const inputs = new Map();
for (const [name, code] of Object.entries(cases)) {
  const result = await build({
    stdin: { contents: code, resolveDir: root, sourcefile: `${name}.tsx` },
    bundle: true,
    minify: true,
    treeShaking: true,
    format: 'esm',
    platform: 'browser',
    target: 'es2020',
    loader: { '.woff2': 'file' },
    external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
    define: { 'process.env.NODE_ENV': '"production"' },
    outfile: path.join(output, `${name}.js`),
    metafile: true,
  });
  const files = await Promise.all(
    Object.keys(result.metafile.outputs)
      .filter((file) => /\.(js|css)$/u.test(file))
      .map(async (file) => {
        const data = await readFile(file);
        return {
          type: path.extname(file).slice(1),
          bytes: data.length,
          gzip: gzipSync(data, { level: 9 }).length,
        };
      }),
  );
  report.cases[name] = Object.fromEntries(
    files.map((file) => [file.type, { bytes: file.bytes, gzip: file.gzip }]),
  );
  report.cases[name].modules = Object.keys(result.metafile.inputs).length;
  inputs.set(name, Object.keys(result.metafile.inputs));
}
// Preserve measured evidence even when a size budget fails.
await writeFile(
  path.join(root, '.quality/bundle-report.json'),
  `${JSON.stringify(report, null, 2)}\n`,
);
console.table(
  Object.entries(report.cases).map(([entry, value]) => ({
    entry,
    'JS gzip KiB': (value.js.gzip / 1024).toFixed(2),
    'CSS gzip KiB': (value.css.gzip / 1024).toFixed(2),
    modules: value.modules,
  })),
);
console.log(
  `Opt-in Noto Sans SC CSS: ${fontsCss.bytes} bytes (${(fontsCssGzip / 1024).toFixed(2)} KiB standalone gzip); foundation CSS: ${(foundationGzip / 1024).toFixed(2)} KiB gzip`,
);
console.log(report.includes);

for (const [name, modules] of inputs) {
  assert.ok(
    !modules.some((file) => /viewerjs|yet-another-react-lightbox/u.test(file)),
    `${name} must not load an external image preview engine`,
  );
  assert.ok(
    !modules.some((file) =>
      /@tanstack[\\/]react-table|@tanstack[\\/]table-core|[\\/]tabletanstack[\\/]/u.test(file),
    ),
    `${name} must not load @tanstack/react-table`,
  );
  if (name === 'table')
    assert.ok(report.cases[name].js.gzip < 96 * 1024, 'Table JS exceeds 96 KiB gzip');
  if (name === 'button') {
    const css = await readFile(path.join(output, `${name}.css`), 'utf8');
    assert.match(css, /\.leaf-button/);
    assert.doesNotMatch(css, /\.leaf-table|\.leaf-input|\.leaf-modal/);
    // Guard against accidentally pulling in unrelated, expensive component families.
    assert.ok(!modules.some((file) => /qrcode\.react/u.test(file)));
    assert.ok(report.cases[name].js.gzip < 5 * 1024, 'Button-only JS regression: over 5 KiB gzip');
    // The fixture now includes the automatically loaded shared foundation.
    // Keep the existing component budget, accounting for that shared CSS separately.
    assert.ok(
      report.cases[name].css.gzip < foundationGzip + 4.25 * 1024,
      'Button CSS regression: foundation plus over 4.25 KiB gzip',
    );
  }
}
// 默认样式不再自动打包内置字体，恢复组件自身紧凑 CSS 预算上限
assert.ok(report.cases.form.js.gzip < 120 * 1024, 'Form JS regression: over 120 KiB gzip');
assert.ok(
  report.cases.form.css.gzip < 21.25 * 1024,
  'Form + services CSS regression: over 21.25 KiB gzip',
);
assert.ok(report.cases.all.js.gzip < 250 * 1024, 'Library JS regression: over 250 KiB gzip');
assert.ok(report.cases.all.css.gzip < 59.5 * 1024, 'Library CSS regression: over 59.5 KiB gzip');
assert.ok(
  report.cases.button.css.gzip < report.cases.all.css.gzip,
  'Component CSS must be smaller than the whole library',
);
