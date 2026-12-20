import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import {
  exportMobileAiDocs,
  publicMobileApi,
} from '../../apps/docs-mobile/scripts/export-mobile-ai-docs.mjs';
import { docsRoot, formatDocs, pageUrl, queryDocs } from '../leaf-ui-mobile/scripts/docs.mjs';

const packageName = '@ifhover/leaf-ui-mobile';
const script = fileURLToPath(new URL('../leaf-ui-mobile/scripts/docs.mjs', import.meta.url));
const repositoryRoot = fileURLToPath(new URL('../..', import.meta.url));

test('mobile docs roots reject empty strings, credentials, queries and insecure remote sites', () => {
  for (const site of [
    '',
    '   ',
    'http://example.com/mobile/',
    'file:///mobile/',
    'https://user:pass@example.com/mobile/',
    'https://example.com/mobile/?v=1',
    'https://example.com/mobile/#top',
  ]) {
    assert.throws(() => docsRoot(site));
  }
  assert.equal(
    docsRoot('https://ifhover.github.io/leaf-ui/mobile').href,
    'https://ifhover.github.io/leaf-ui/mobile/',
  );
  assert.equal(docsRoot('http://127.0.0.1:3001/mobile/').href, 'http://127.0.0.1:3001/mobile/');
});

test('exportMobileAiDocs exports complete index and verifies every real mobile package export has documentation', async () => {
  const realExports = await publicMobileApi(repositoryRoot);
  assert.ok(realExports.some((entry) => entry.name === 'Button'));
  assert.ok(realExports.some((entry) => entry.name === 'MobilePortalProvider'));
  assert.ok(realExports.some((entry) => entry.name === 'Backdrop'));

  const tempDir = await mkdtemp(path.join(tmpdir(), 'leaf-m-export-test-'));
  try {
    const repoManifest = JSON.parse(
      await readFile(path.join(repositoryRoot, 'packages/mobile/package.json'), 'utf8'),
    );
    const fakeOutput = path.join(tempDir, 'doc_build');
    const seenSlugs = new Set(
      realExports.map((entry) =>
        entry.module === './shared/portal'
          ? 'guide/getting-started'
          : entry.module === './shared/backdrop'
            ? 'components/popup'
            : `components/${entry.module.replace(/^\.\//, '')}`,
      ),
    );
    // 验证仓库真实 .mdx 页面确实覆盖所有公开模块导出
    for (const slug of seenSlugs) {
      const mdxPath = path.join(repositoryRoot, 'apps/docs-mobile/docs', `${slug}.mdx`);
      const mdxContent = await readFile(mdxPath, 'utf8');
      assert.match(mdxContent, /^#\s+/m, `缺少标题: ${slug}`);

      const mdOut = path.join(fakeOutput, `${slug}.md`);
      await mkdir(path.dirname(mdOut), { recursive: true });
      await writeFile(mdOut, `# ${slug}\n\n${mdxContent.slice(0, 120)}`);
    }

    await writeFile(path.join(fakeOutput, 'index.md'), '# 介绍\n\n移动端介绍。');
    await mkdir(path.join(fakeOutput, 'guide'), { recursive: true });
    await writeFile(path.join(fakeOutput, 'guide/theming.md'), '# 主题与颜色\n\n覆盖 CSS 变量。');
    const designStandardsMdx = await readFile(
      path.join(repositoryRoot, 'apps/docs-mobile/docs/guide/design-standards.mdx'),
      'utf8',
    );
    assert.match(designStandardsMdx, /^# 界面设计与规范/m);
    await writeFile(
      path.join(fakeOutput, 'guide/design-standards.md'),
      `# 界面设计与规范\n\n${designStandardsMdx.slice(0, 160)}`,
    );
    await mkdir(path.join(fakeOutput, 'templates'), { recursive: true });
    await writeFile(path.join(fakeOutput, 'templates/settings.md'), '# 账户与系统设置\n\n模板页。');
    await writeFile(path.join(fakeOutput, 'llms.txt'), '# Leaf UI Mobile\n\n- [介绍](/index.md)\n');
    await writeFile(path.join(fakeOutput, 'llms-full.txt'), 'old');

    const commit = 'c'.repeat(40);
    const index = await exportMobileAiDocs({
      repository: repositoryRoot,
      output: fakeOutput,
      base: '/leaf-ui/mobile/',
      sourceCommit: commit,
    });

    assert.equal(index.schemaVersion, 1);
    assert.equal(index.package, packageName);
    assert.equal(index.version, repoManifest.version);
    assert.equal(index.sourceCommit, commit);
    assert.ok(index.pages.some((p) => p.id === 'intro' && p.markdown === 'index.md'));
    assert.ok(index.pages.some((p) => p.id === 'guide/theming'));
    assert.ok(index.pages.some((p) => p.id === 'guide/design-standards'));
    assert.ok(index.pages.some((p) => p.id === 'templates/settings'));

    const portalPage = index.pages.find((p) => p.id === 'guide/getting-started');
    assert.ok(portalPage.symbols.some((s) => s.name === 'MobilePortalProvider'));

    const popupPage = index.pages.find((p) => p.id === 'components/popup');
    assert.ok(popupPage.symbols.some((s) => s.name === 'Backdrop'));

    const buttonMd = await readFile(path.join(fakeOutput, 'components/button.md'), 'utf8');
    assert.match(
      buttonMd,
      new RegExp(
        `^> Leaf UI Mobile ${repoManifest.version.replaceAll('.', '\\.')} · Package: @ifhover/leaf-ui-mobile · Source: ${commit}`,
      ),
    );
    assert.match(
      buttonMd,
      /Browser documentation: https:\/\/ifhover\.github\.io\/leaf-ui\/mobile\/components\/button\.html/,
    );
    assert.equal(
      await readFile(path.join(fakeOutput, 'llm.txt'), 'utf8'),
      await readFile(path.join(fakeOutput, 'llms.txt'), 'utf8'),
    );
    assert.match(
      await readFile(path.join(fakeOutput, 'llms.txt'), 'utf8'),
      /https:\/\/ifhover\.github\.io\/leaf-ui\/mobile\/api\/index\.json/,
    );
  } finally {
    await rm(tempDir, { recursive: true, force: true });
  }
});

test('mobile queryDocs supports list, api, guide, template and guards malicious paths & oversized responses', async () => {
  const version = '0.1.0';
  const index = {
    schemaVersion: 1,
    package: packageName,
    version,
    exports: [
      { name: 'Picker', kind: 'export', importPath: packageName },
      { name: 'PickerProps', kind: 'type', importPath: packageName },
    ],
    pages: [
      {
        id: 'intro',
        language: 'zh',
        title: '介绍',
        markdown: 'index.md',
        html: 'index.html',
        symbols: [],
      },
      {
        id: 'guide/theming',
        language: 'zh',
        title: '主题与颜色',
        markdown: 'guide/theming.md',
        html: 'guide/theming.html',
        symbols: [],
      },
      {
        id: 'components/picker',
        language: 'zh',
        title: 'Picker',
        markdown: 'components/picker.md',
        html: 'components/picker.html',
        symbols: [
          { name: 'Picker', kind: 'export', importPath: packageName },
          { name: 'PickerProps', kind: 'type', importPath: packageName },
        ],
      },
      {
        id: 'templates/settings',
        language: 'zh',
        title: '账户与系统设置',
        markdown: 'templates/settings.md',
        html: 'templates/settings.html',
        symbols: [],
      },
    ],
  };

  const md = (title) => `> Leaf UI Mobile ${version} · Package: ${packageName}\n\n# ${title}\n`;
  const routes = new Map([
    ['api/index.json', index],
    ['index.md', md('介绍')],
    ['guide/theming.md', md('主题与颜色')],
    ['components/picker.md', md('Picker 滚轮选择器')],
    ['templates/settings.md', md('账户与系统设置')],
  ]);

  const fetcher = async (url, options) => {
    assert.equal(options.redirect, 'error');
    const rel = url.href.slice('https://ifhover.github.io/leaf-ui/mobile/'.length);
    const val = routes.get(rel);
    if (!val) return new Response('', { status: 404 });
    return typeof val === 'string' ? new Response(val) : Response.json(val);
  };

  const listRes = await queryDocs({ list: true, fetcher });
  assert.deepEqual(listRes.guides, ['intro', 'theming']);
  assert.deepEqual(listRes.templates, ['settings']);
  assert.equal(listRes.exports.length, 2);
  assert.equal(formatDocs(listRes), null);

  const apiRes = await queryDocs({ api: 'PickerProps', fetcher });
  assert.match(apiRes.markdown, /# Picker 滚轮选择器/);
  assert.equal(
    apiRes.page,
    'https://ifhover.github.io/leaf-ui/mobile/components/picker.html'.replace(/\.html$/, '.md'),
  );

  const guideIntro = await queryDocs({ guide: 'intro', fetcher });
  assert.match(guideIntro.markdown, /# 介绍/);

  const guideTheming = await queryDocs({ guide: 'guide/theming', fetcher });
  assert.match(guideTheming.markdown, /# 主题与颜色/);

  const templateRes = await queryDocs({ template: 'settings', fetcher });
  assert.match(templateRes.markdown, /# 账户与系统设置/);

  await assert.rejects(queryDocs({ api: 'UnknownComp', fetcher }), /UnknownComp is not exported/);
  await assert.rejects(queryDocs({ api: 'Picker', guide: 'theming', fetcher }), /at a time/);

  const root = new URL('https://ifhover.github.io/leaf-ui/mobile/');
  for (const invalid of ['../api/index.json', '/components/picker.md', '%2e%2e/a.md']) {
    assert.throws(() => pageUrl(root, invalid), /invalid Markdown path/);
  }

  // 验证单页 1 MiB 字节上限并取消响应流
  const largeBytes = new TextEncoder().encode(
    `> Leaf UI Mobile ${version} · Package: ${packageName}\n\n${'中'.repeat(600_000)}`,
  );
  let offset = 0;
  let canceled = false;
  const stream = new ReadableStream({
    pull(controller) {
      if (offset >= largeBytes.byteLength) {
        controller.close();
        return;
      }
      controller.enqueue(largeBytes.subarray(offset, offset + 65536));
      offset += 65536;
    },
    cancel() {
      canceled = true;
    },
  });
  await assert.rejects(
    queryDocs({
      api: 'Picker',
      fetcher: async (url) =>
        url.pathname.endsWith('picker.md')
          ? new Response(stream)
          : fetcher(url, { redirect: 'error' }),
    }),
    /1 MiB|limit/,
  );
  assert.equal(canceled, true);

  // 本地 HTTP 服务验证真实 CLI 进程（含无包目录与可选本地包目录）
  const tmpApp = await mkdtemp(path.join(tmpdir(), 'leaf-m-cli-'));
  const server = createServer((req, res) => {
    const prefix = '/leaf-ui/mobile/';
    const rel = req.url.slice(prefix.length);
    const val = routes.get(rel);
    if (!val) {
      res.writeHead(404);
      res.end();
      return;
    }
    if (typeof val === 'string') {
      res.end(val);
      return;
    }
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify(val));
  });
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
  try {
    const docsSite = `http://127.0.0.1:${server.address().port}/leaf-ui/mobile/`;
    const runCli = (args) =>
      new Promise((resolve, reject) => {
        const child = spawn(
          process.execPath,
          [script, '--project', tmpApp, '--docs-site', docsSite, ...args],
          { cwd: tmpApp, windowsHide: true, stdio: ['ignore', 'pipe', 'pipe'] },
        );
        let stdout = '';
        let stderr = '';
        child.stdout.on('data', (c) => {
          stdout += c;
        });
        child.stderr.on('data', (c) => {
          stderr += c;
        });
        child.once('error', reject);
        child.once('close', (code) => resolve({ code, stdout, stderr }));
      });

    const listed = await runCli(['--list', '--json']);
    assert.equal(listed.code, 0, listed.stderr);
    const parsedList = JSON.parse(listed.stdout);
    assert.deepEqual(parsedList.templates, ['settings']);
    assert.equal(parsedList.metadata.installed, undefined);

    // 模拟已安装本地移动端包时附带 installed 信息
    const depDir = path.join(tmpApp, 'node_modules', packageName);
    await mkdir(depDir, { recursive: true });
    await writeFile(
      path.join(depDir, 'package.json'),
      JSON.stringify({
        name: packageName,
        version: '0.1.0',
        types: './dist/esm/index.d.ts',
        exports: { './package.json': './package.json' },
      }),
    );

    const theming = await runCli(['--guide', 'theming']);
    assert.equal(theming.code, 0, theming.stderr);
    assert.match(theming.stdout, /# 主题与颜色/);
    assert.match(theming.stdout, /"installed":/);
  } finally {
    server.closeAllConnections();
    await new Promise((resolve) => server.close(resolve));
    await rm(tmpApp, { recursive: true, force: true });
  }
});

test('leaf-ui-mobile SKILL.md metadata and progressive design references are complete and non-empty', async () => {
  const skillDir = path.join(repositoryRoot, 'skills/leaf-ui-mobile');
  const skillMd = await readFile(path.join(skillDir, 'SKILL.md'), 'utf8');
  assert.match(skillMd, /^\s*version:\s*"1\.2\.1"/m);
  for (const rel of ['references/design-guidelines.md', 'references/patterns.md']) {
    assert.ok(skillMd.includes(rel), `SKILL.md 应引用 ${rel}`);
    const refContent = await readFile(path.join(skillDir, rel), 'utf8');
    assert.ok(refContent.trim().length > 200, `${rel} 内容不能为空`);
  }

  // 校验 Component Selection Matrix 覆盖所有非 shared 公开组件模块，防止发版后静态选型表漂移
  const matrixMatch = skillMd.match(/## Component Selection Matrix\r?\n([\s\S]*?)(?=\r?\n##\s|$)/);
  assert.ok(matrixMatch, 'SKILL.md 应包含 Component Selection Matrix 章节');
  const matrixSection = matrixMatch[1];

  const mobileExports = await publicMobileApi(repositoryRoot);
  const exportedNames = new Set(
    mobileExports.filter((entry) => entry.kind === 'export').map((entry) => entry.name),
  );
  const componentModules = [
    ...new Set(
      mobileExports
        .map((entry) => entry.module)
        .filter((modulePath) => !modulePath.startsWith('./shared/')),
    ),
  ];
  for (const modulePath of componentModules) {
    const slug = modulePath.replace(/^\.\//, '').replace(/\/index$/, '');
    const componentName = slug
      .split('-')
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join('');
    assert.ok(exportedNames.has(componentName), `模块 ${modulePath} 应导出主组件 ${componentName}`);
    assert.ok(
      matrixSection.includes(`\`${componentName}\``),
      `SKILL.md 的 Component Selection Matrix 缺少组件 ${componentName}`,
    );
  }
});
