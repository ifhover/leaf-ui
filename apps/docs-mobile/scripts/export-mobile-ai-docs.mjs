import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { parseArgs } from 'node:util';

// 公开导出模块路径到文档页面 ID 的映射例外
const MODULE_PAGE_OVERRIDES = new Map([
  ['./shared/portal', 'guide/getting-started'],
  ['./shared/backdrop', 'components/popup'],
]);

async function walkFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  return (
    await Promise.all(
      entries.map((entry) => {
        const file = path.join(directory, entry.name);
        return entry.isDirectory() ? walkFiles(file) : [file];
      }),
    )
  ).flat();
}

function validateBase(base) {
  if (!/^\/(?:[\w.-]+\/)*$/.test(base)) {
    throw new Error('移动端文档 base 必须是以 / 结尾的绝对站内路径。');
  }
}

/**
 * 解析 packages/mobile/src/index.ts 中的全部公开导出符号与类型。
 */
export function parseMobileExports(source, packageName) {
  return [...source.matchAll(/export\s+(type\s+)?\{([^}]+)\}\s+from\s+['"]([^'"]+)['"]/g)].flatMap(
    (match) =>
      match[2]
        .split(',')
        .map((item) => item.trim())
        .filter(Boolean)
        .map((item) => ({
          name: item
            .split(/\s+as\s+/)
            .at(-1)
            .replace(/^type\s+/, ''),
          module: match[3],
          kind: match[1] || item.startsWith('type ') ? 'type' : 'export',
          importPath: packageName,
        })),
  );
}

/**
 * 读取移动端组件库真实公共 API 列表。
 */
export async function publicMobileApi(repository) {
  const manifest = JSON.parse(
    await readFile(path.join(repository, 'packages/mobile/package.json'), 'utf8'),
  );
  if (manifest.name !== '@ifhover/leaf-ui-mobile') {
    throw new Error(`意外的移动端包名: ${manifest.name}`);
  }
  const source = await readFile(path.join(repository, 'packages/mobile/src/index.ts'), 'utf8');
  return parseMobileExports(source, manifest.name);
}

function resolveModulePageId(modulePath, availablePages) {
  const override = MODULE_PAGE_OVERRIDES.get(modulePath);
  if (override && availablePages.has(override)) {
    return override;
  }
  const slug = modulePath.replace(/^\.\//, '').replace(/\/index$/, '');
  const candidate = `components/${slug}`;
  return availablePages.has(candidate) ? candidate : null;
}

/**
 * 导出移动端文档的 AI 检索索引与来源标注 Markdown 页面。
 */
export async function exportMobileAiDocs({ repository, output, base = '/', sourceCommit = null }) {
  validateBase(base);
  const manifest = JSON.parse(
    await readFile(path.join(repository, 'packages/mobile/package.json'), 'utf8'),
  );
  const version = manifest.version;
  const exportsList = await publicMobileApi(repository);
  const files = await walkFiles(output);
  const markdownFiles = files
    .filter((file) => {
      const relative = path.relative(output, file).replaceAll(path.sep, '/');
      return relative === 'index.md' || /^(?:guide|components|templates)\/.+\.md$/.test(relative);
    })
    .sort();

  const availablePages = new Set(
    markdownFiles.map((file) => {
      const relative = path.relative(output, file).replaceAll(path.sep, '/');
      return relative === 'index.md' ? 'intro' : relative.replace(/\.md$/, '');
    }),
  );

  const origin = 'https://ifhover.github.io';
  const pages = [];
  for (const file of markdownFiles) {
    const relative = path.relative(output, file).replaceAll(path.sep, '/');
    const id = relative === 'index.md' ? 'intro' : relative.replace(/\.md$/, '');
    const html = relative.replace(/\.md$/, '.html');
    const original = await readFile(file, 'utf8');
    // 防止在本地增量测试中重复追加头部元数据
    const body = original.replace(
      /^> Leaf UI Mobile [^\n]*\n> Browser documentation: [^\n]*\n\n/,
      '',
    );
    const title = body.match(/^#\s+(.+)$/m)?.[1]?.trim() ?? id;
    const symbols = exportsList
      .filter((entry) => resolveModulePageId(entry.module, availablePages) === id)
      .map(({ name, kind, importPath }) => ({ name, kind, importPath }));

    const header = `> Leaf UI Mobile ${version} · Package: ${manifest.name}${sourceCommit ? ` · Source: ${sourceCommit}` : ''}\n> Browser documentation: ${origin}${base}${html}\n\n`;
    await writeFile(file, header + body, 'utf8');
    pages.push({
      id,
      language: 'zh',
      title,
      markdown: relative,
      html,
      symbols,
    });
  }

  if (!pages.some((page) => page.id === 'components/button')) {
    throw new Error('移动端文档未生成组件 Markdown 页面，请确认 llms: true 已开启。');
  }

  const undocumented = exportsList.filter(
    (entry) => !pages.some((page) => page.symbols.some((symbol) => symbol.name === entry.name)),
  );
  if (undocumented.length > 0) {
    throw new Error(
      `以下移动端公共导出尚无对应文档页面: ${undocumented.map((entry) => `${entry.name} (${entry.module})`).join(', ')}`,
    );
  }

  // 同步重写 llms-full.txt 以保留每页的来源头部
  const fullBundlePath = path.join(output, 'llms-full.txt');
  try {
    await readFile(fullBundlePath, 'utf8');
    const chunks = await Promise.all(markdownFiles.map((page) => readFile(page, 'utf8')));
    await writeFile(fullBundlePath, chunks.join('\n\n'), 'utf8');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }

  const index = {
    schemaVersion: 1,
    package: manifest.name,
    version,
    sourceCommit,
    exports: exportsList.map(({ name, kind, importPath }) => ({ name, kind, importPath })),
    pages: pages.sort((left, right) => left.id.localeCompare(right.id)),
  };

  await mkdir(path.join(output, 'api'), { recursive: true });
  await writeFile(path.join(output, 'api/index.json'), `${JSON.stringify(index, null, 2)}\n`);

  let llmsBody = '';
  try {
    llmsBody = (await readFile(path.join(output, 'llms.txt'), 'utf8')).replace(/^# .+\n/, '');
  } catch (error) {
    if (error.code !== 'ENOENT') throw error;
  }
  const llmsText = `# Leaf UI Mobile ${version}\n\n> Latest documentation for ${manifest.name}@${version}.\n\nRead only the pages required for your task.\n\n## API discovery\n\n- [API and exported type index](${origin}${base}api/index.json): Map exact public exports to individual Markdown pages.\n\n${llmsBody.trimStart()}`;
  await writeFile(path.join(output, 'llms.txt'), llmsText, 'utf8');
  await writeFile(path.join(output, 'llm.txt'), llmsText, 'utf8');

  console.log(
    `Leaf UI Mobile AI documentation exported (${version}): ${pages.length} pages, ${index.exports.length} exports.`,
  );
  return index;
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { values } = parseArgs({ options: { output: { type: 'string' } } });
  const repository = fileURLToPath(new URL('../../../', import.meta.url));
  await exportMobileAiDocs({
    repository,
    output: path.resolve(values.output ?? path.join(repository, 'apps/docs-mobile/doc_build')),
    base: process.env.LEAF_MOBILE_DOCS_BASE || '/',
    sourceCommit: process.env.LEAF_DOCS_SOURCE_COMMIT || null,
  });
}
