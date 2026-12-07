import assert from 'node:assert/strict';
import { copyFile, mkdir, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';

const require = createRequire(import.meta.url);
const root = path.resolve(import.meta.dirname, '..');

// 通过 createRequire 定位源字体包目录，兼容 pnpm 依赖隔离布局
const packageJsonPath = require.resolve('@fontsource-variable/noto-sans-sc/package.json');
const fontPackageDir = path.dirname(packageJsonPath);
const fontManifest = JSON.parse(await readFile(packageJsonPath, 'utf8'));

const cssPath = path.join(fontPackageDir, 'index.css');
const cssContent = await readFile(cssPath, 'utf8');

assert.ok(cssContent.includes('@font-face'), '源字体 CSS 必须包含 @font-face 声明');
assert.ok(
  cssContent.includes("'Noto Sans SC Variable'"),
  "源字体 CSS 必须包含 'Noto Sans SC Variable' 字体族声明",
);
assert.ok(cssContent.includes('unicode-range'), '源字体 CSS 必须包含 unicode-range 分片规则');

// 解析所有分片字体文件引用，兼容无引号与单双引号写法
const urlMatches = [...cssContent.matchAll(/url\(\s*['"]?\.\/files\/([^)'"\s]+)['"]?\s*\)/gu)];
assert.ok(urlMatches.length > 0, '未能从源字体 CSS 中提取到任何分片文件引用');

const allUrls = [...cssContent.matchAll(/url\(/gu)];
assert.equal(
  urlMatches.length,
  allUrls.length,
  '源字体 CSS 中存在非 ./files/ 目录的 url() 引用，请检查源包结构',
);

const referencedFiles = [...new Set(urlMatches.map((match) => match[1]))];
const sourceFilesDir = path.join(fontPackageDir, 'files');

for (const filename of referencedFiles) {
  const sourceFile = path.join(sourceFilesDir, filename);
  const info = await stat(sourceFile);
  assert.ok(info.isFile(), `缺少分片字体文件: ${sourceFile}`);
}

const licenseSource = path.join(fontPackageDir, 'LICENSE');
const licenseInfo = await stat(licenseSource);
assert.ok(licenseInfo.isFile() && licenseInfo.size > 0, '缺少源字体包 LICENSE 文件');

const distFontsDir = path.join(root, 'dist/fonts');
const distFilesDir = path.join(distFontsDir, 'files');

// 清空旧分片文件后重建目录，确保产物仅包含当前引用分片
await rm(distFilesDir, { recursive: true, force: true });
await mkdir(distFilesDir, { recursive: true });

let totalBytes = 0;
for (const filename of referencedFiles) {
  const sourceFile = path.join(sourceFilesDir, filename);
  const targetFile = path.join(distFilesDir, filename);
  await copyFile(sourceFile, targetFile);
  totalBytes += (await stat(targetFile)).size;
}

const headerComment = [
  `/* 字体来源: ${fontManifest.name}@${fontManifest.version} */`,
  `/* 许可证: ${fontManifest.license ?? 'OFL-1.1'} (完整声明见同级目录 LICENSE 文件) */`,
  '',
].join('\n');

await writeFile(path.join(distFontsDir, 'noto-sans-sc.css'), `${headerComment}${cssContent}`);
await copyFile(licenseSource, path.join(distFontsDir, 'LICENSE'));

// 让全量样式入口 ./styles/all.css (dist/esm/styles/index.css) 也在顶部自动引入内置字体
const allStylesPath = path.join(root, 'dist/esm/styles/index.css');
const fontImportLine = "@import '../../fonts/noto-sans-sc.css';";
try {
  const allStylesCss = await readFile(allStylesPath, 'utf8');
  if (!allStylesCss.startsWith(fontImportLine)) {
    await writeFile(allStylesPath, `${fontImportLine}\n${allStylesCss}`);
    const allStylesMapPath = `${allStylesPath}.map`;
    try {
      const sourceMap = JSON.parse(await readFile(allStylesMapPath, 'utf8'));
      if (typeof sourceMap.mappings === 'string') {
        sourceMap.mappings = `;${sourceMap.mappings}`;
        await writeFile(allStylesMapPath, JSON.stringify(sourceMap));
      }
    } catch (error) {
      if (error.code !== 'ENOENT') throw error;
    }
  }
} catch (error) {
  if (error.code !== 'ENOENT') throw error;
}

console.log(
  `Built ${referencedFiles.length} Noto Sans SC font slices (${totalBytes} bytes) to dist/fonts.`,
);
