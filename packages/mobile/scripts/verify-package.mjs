import assert from 'node:assert/strict';
import { readFile, stat } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const packageRoot = new URL('../', import.meta.url);
const manifest = JSON.parse(await readFile(new URL('package.json', packageRoot), 'utf8'));
const require = createRequire(import.meta.url);
const { build } = await import(
  pathToFileURL(
    require.resolve('esbuild', { paths: [path.resolve(fileURLToPath(packageRoot), '../react')] }),
  )
);

let cjsExists = true;
try {
  await stat(new URL('dist/cjs', packageRoot));
} catch (error) {
  if (error.code === 'ENOENT') cjsExists = false;
  else throw error;
}
assert.equal(cjsExists, false, 'dist/cjs must not be published in ESM-only mobile builds');

let componentCount = 0;
for (const [subpath, targets] of Object.entries(manifest.exports)) {
  if (subpath === './package.json') continue;
  if (typeof targets === 'string') {
    const file = new URL(targets, packageRoot);
    assert.ok((await stat(file)).isFile(), `${subpath} target exists`);
    continue;
  }
  assert.equal(targets.require, undefined, `${subpath} must be ESM-only`);
  assert.equal(targets.browser?.require, undefined, `${subpath} browser must be ESM-only`);
  for (const target of Object.values(targets.import))
    assert.ok((await stat(new URL(target, packageRoot))).isFile(), `${subpath}: ${target}`);
  if (targets.browser?.import) {
    for (const target of Object.values(targets.browser.import))
      assert.ok(
        (await stat(new URL(target, packageRoot))).isFile(),
        `${subpath} browser: ${target}`,
      );
  }
  if (subpath !== '.') componentCount++;
}

// 验证单组件自动浏览器样式只加载自身与 foundation，不带入全量移动端 CSS 或未使用的 backdrop
const buttonBundle = await build({
  stdin: {
    contents: "export { Button } from '@ifhover/leaf-ui-mobile/button';",
    resolveDir: fileURLToPath(packageRoot),
  },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  outfile: 'mobile-button.js',
  write: false,
  external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
});
const buttonCss = buttonBundle.outputFiles.find((file) => file.path.endsWith('.css'))?.text ?? '';
assert.ok(buttonCss.includes('--leaf-m-primary'), 'mobile button loads foundation tokens');
assert.ok(buttonCss.includes('.leaf-m-button'), 'mobile button loads its own styles');
assert.ok(!buttonCss.includes('.leaf-m-backdrop'), 'mobile button excludes unused backdrop styles');
assert.ok(
  !buttonCss.includes('.leaf-m-calendar'),
  'mobile button excludes unrelated component styles',
);

// 验证带遮罩的 Popup 自动引入 shared-backdrop.css，且显式 ./popup/style.css 同样可用
const popupBundle = await build({
  stdin: {
    contents: "export { Popup } from '@ifhover/leaf-ui-mobile/popup';",
    resolveDir: fileURLToPath(packageRoot),
  },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  outfile: 'mobile-popup.js',
  write: false,
  external: ['react', 'react-dom', 'react/*', 'react-dom/*'],
});
const popupCss = popupBundle.outputFiles.find((file) => file.path.endsWith('.css'))?.text ?? '';
assert.ok(popupCss.includes('.leaf-m-popup'), 'mobile popup loads popup styles');
assert.ok(popupCss.includes('.leaf-m-backdrop'), 'mobile popup loads shared backdrop styles');
assert.ok(
  !popupCss.includes('.leaf-m-calendar'),
  'mobile popup excludes unrelated component styles',
);

const explicitButtonStyle = await build({
  stdin: {
    contents: "import '@ifhover/leaf-ui-mobile/button/style.css';",
    resolveDir: fileURLToPath(packageRoot),
  },
  bundle: true,
  format: 'esm',
  platform: 'browser',
  outfile: 'mobile-button-style.js',
  write: false,
});
const explicitCss =
  explicitButtonStyle.outputFiles.find((file) => file.path.endsWith('.css'))?.text ?? '';
assert.ok(explicitCss.includes('.leaf-m-button') && explicitCss.includes('--leaf-m-primary'));
assert.ok(!explicitCss.includes('.leaf-m-calendar'));

console.log(
  `Verified ${componentCount} mobile ESM subpaths, automatic browser CSS and per-component style exports.`,
);
