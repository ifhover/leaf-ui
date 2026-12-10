#!/usr/bin/env node
import { readFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { parseArgs } from 'node:util';

export const packageName = '@ifhover/leaf-ui-mobile';
export const docsSite = 'https://ifhover.github.io/leaf-ui/mobile/';
const versionPattern = /^\d+\.\d+\.\d+(?:[-+][a-zA-Z0-9.-]+)*$/;

/**
 * 尝试从目标应用解析本地安装的 @ifhover/leaf-ui-mobile（仅作辅助参考）。
 */
export async function resolveInstallation(project) {
  const directory = path.resolve(project);
  const require = createRequire(
    pathToFileURL(path.join(directory, '__leaf_ui_mobile_resolve__.cjs')),
  );
  let manifestPath;
  try {
    manifestPath = require.resolve(`${packageName}/package.json`);
  } catch (error) {
    if (!['MODULE_NOT_FOUND', 'ERR_PACKAGE_PATH_NOT_EXPORTED'].includes(error.code)) throw error;
    throw new Error(`Cannot resolve ${packageName} from ${directory}.`);
  }
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (manifest.name !== packageName || !versionPattern.test(manifest.version)) {
    throw new Error(`Invalid installed package metadata at ${manifestPath}`);
  }
  const types = manifest.types ?? manifest.exports?.['.']?.import?.types;
  return {
    package: packageName,
    version: manifest.version,
    project: directory,
    packagePath: manifestPath,
    typesPath: typeof types === 'string' ? path.resolve(path.dirname(manifestPath), types) : null,
  };
}

export async function tryResolveInstallation(project) {
  if (!project) return null;
  try {
    return await resolveInstallation(project);
  } catch (error) {
    if (error.message.startsWith('Cannot resolve ')) return null;
    throw error;
  }
}

/**
 * 校验并规范化移动端文档站点根地址。
 */
export function docsRoot(site = docsSite) {
  if (typeof site !== 'string' || site.trim().length === 0) {
    throw new Error('Documentation base URL must be a non-empty string.');
  }
  const base = new URL(site.endsWith('/') ? site : `${site}/`);
  if (
    base.protocol !== 'https:' &&
    !(base.protocol === 'http:' && ['localhost', '127.0.0.1', '[::1]'].includes(base.hostname))
  ) {
    throw new Error('Documentation must use HTTPS (HTTP is allowed for localhost testing).');
  }
  if (base.username || base.password || base.search || base.hash) {
    throw new Error('Documentation base cannot contain credentials, a query or a fragment.');
  }
  return base;
}

/**
 * 校验并拼接安全的站内 Markdown 页面地址，禁止路径逃逸。
 */
export function pageUrl(root, markdown) {
  if (typeof markdown !== 'string' || !/^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.md$/.test(markdown)) {
    throw new Error('The API index contains an invalid Markdown path.');
  }
  const url = new URL(markdown, root);
  if (url.origin !== root.origin || !url.pathname.startsWith(root.pathname)) {
    throw new Error('Documentation cannot leave the documentation root directory.');
  }
  return url;
}

async function readUrl(url, fetcher) {
  const response = await fetcher(url, { redirect: 'error', signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error(`Documentation request returned ${response.status}: ${url}`);
  const limit = 1024 * 1024;
  const reader = response.body?.getReader();
  if (!reader) return '';
  const decoder = new TextDecoder();
  let size = 0;
  let content = '';
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) return content + decoder.decode();
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        throw new Error('Documentation response exceeds the single-page limit (1 MiB).');
      }
      content += decoder.decode(value, { stream: true });
    }
  } finally {
    reader.releaseLock();
  }
}

function normalizeGuideId(guide) {
  const clean = String(guide)
    .trim()
    .replace(/^guide\//, '');
  return clean === 'intro' ? 'intro' : `guide/${clean}`;
}

function normalizeTemplateId(template) {
  const clean = String(template)
    .trim()
    .replace(/^templates\//, '');
  return `templates/${clean}`;
}

/**
 * 查询最新移动端组件文档、指南或页面模板。
 */
export async function queryDocs({
  installation = null,
  api,
  guide,
  template,
  list = false,
  site = docsSite,
  fetcher = fetch,
}) {
  if ([Boolean(api), Boolean(guide), Boolean(template), Boolean(list)].filter(Boolean).length > 1) {
    throw new Error('Query one API, one guide, one template or the export list at a time.');
  }

  const root = docsRoot(site);
  const index = JSON.parse(await readUrl(new URL('api/index.json', root), fetcher));
  if (
    index.schemaVersion !== 1 ||
    index.package !== packageName ||
    typeof index.version !== 'string' ||
    !Array.isArray(index.pages) ||
    !Array.isArray(index.exports)
  ) {
    throw new Error('Documentation metadata does not match supported Leaf UI Mobile schema.');
  }

  const metadata = {
    package: index.package,
    version: index.version,
    documentation: root.href,
    ...(installation ? { installed: installation } : {}),
  };

  if (list) {
    return {
      metadata,
      exports: index.exports,
      guides: index.pages
        .filter((page) => page.id === 'intro' || page.id?.startsWith('guide/'))
        .map((page) => (page.id === 'intro' ? 'intro' : page.id.slice('guide/'.length))),
      templates: index.pages
        .filter((page) => page.id?.startsWith('templates/'))
        .map((page) => page.id.slice('templates/'.length)),
    };
  }

  if (!api && !guide && !template) {
    return { metadata };
  }

  if (api && !index.exports.some((entry) => entry.name === api)) {
    throw new Error(`${api} is not exported by ${index.package}@${index.version}.`);
  }

  const targetId = guide
    ? normalizeGuideId(guide)
    : template
      ? normalizeTemplateId(template)
      : null;

  const page = index.pages.find((entry) =>
    api ? entry.symbols?.some((symbol) => symbol.name === api) : entry.id === targetId,
  );
  if (!page) {
    throw new Error(
      `No documentation for ${api ?? guide ?? template} in Leaf UI Mobile ${index.version}.`,
    );
  }

  const url = pageUrl(root, page.markdown);
  const markdown = await readUrl(url, fetcher);
  const identity = markdown.split('\n', 1)[0].trimEnd().split(' · ');
  if (
    identity[0] !== `> Leaf UI Mobile ${index.version}` ||
    identity[1] !== `Package: ${index.package}`
  ) {
    throw new Error('The Markdown page does not identify the expected Leaf UI Mobile release.');
  }

  return {
    metadata,
    mode: 'page',
    page: url.href,
    markdown,
  };
}

export function formatDocs(result) {
  return result.markdown ?? null;
}

export async function main(args = process.argv.slice(2)) {
  const { values } = parseArgs({
    args,
    options: {
      project: { type: 'string', default: process.cwd() },
      api: { type: 'string' },
      guide: { type: 'string' },
      template: { type: 'string' },
      json: { type: 'boolean', default: false },
      list: { type: 'boolean', default: false },
      'docs-site': { type: 'string', default: docsSite },
      help: { type: 'boolean', short: 'h' },
    },
  });

  if (values.help) {
    console.log(
      'Usage: node docs.mjs [--project <app>] [--api <export> | --guide <name> | --template <name> | --list] [--json] [--docs-site <url>]\nQueries the latest published Leaf UI Mobile documentation by default.',
    );
    return;
  }

  const installation = await tryResolveInstallation(values.project);
  let result;
  try {
    result = await queryDocs({
      installation,
      api: values.api,
      guide: values.guide,
      template: values.template,
      list: values.list,
      site: values['docs-site'],
    });
  } catch (error) {
    const installedNote = installation
      ? `\nInstalled: ${installation.package}@${installation.version}\nDeclarations: ${installation.typesPath ?? '(not declared by the package)'}`
      : '';
    throw new Error(`${error.message}${installedNote}`, { cause: error });
  }

  const markdown = formatDocs(result);
  if (values.json || !markdown) {
    console.log(JSON.stringify(result, null, 2));
  } else {
    console.log(JSON.stringify(result.metadata, null, 2));
    console.log(`\nSource: ${result.page}\n\n${markdown}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  try {
    await main();
  } catch (error) {
    console.error(`Leaf UI Mobile documentation: ${error.message}`);
    process.exitCode = 1;
  }
}
