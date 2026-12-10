import assert from 'node:assert/strict';
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import test from 'node:test';
import {
  docsRoot,
  pageUrl,
  queryDocs,
  resolveInstallation,
  tryResolveInstallation,
} from '../leaf-ui/scripts/docs.mjs';

const packageName = '@ifhover/leaf-ui';
const latestVersion = '1.2.3';
const index = (version = latestVersion, name = 'Button', pkg = packageName) => ({
  schemaVersion: 1,
  package: pkg,
  version,
  exports: [{ name, kind: 'export' }],
  pages: ['en', 'zh'].map((language) => ({
    id: 'components/button',
    language,
    markdown: `${language === 'en' ? 'en/' : ''}components/button.md`,
    symbols: [{ name, kind: 'export' }],
  })),
});
const markdown = (version = latestVersion, pkg = packageName) =>
  `> Leaf UI ${version} · Package: ${pkg}\n\n# Button\n\n| Property | Type |\n| --- | --- |\n| children | ReactNode |`;
const legacyResponse = (url, data, body) =>
  url.pathname.endsWith('/ai/v1/index.json')
    ? new Response('', { status: 404 })
    : url.pathname.endsWith('.json')
      ? Response.json(data)
      : new Response(body);

test('docs roots reject empty strings, path escapes and insecure remote sites', () => {
  for (const site of [
    '',
    '   ',
    'http://example.com/docs/',
    'file:///docs/',
    'https://user:password@example.com/docs/',
    'https://example.com/docs/?version=latest',
    'https://example.com/docs/#latest',
  ])
    assert.throws(() => docsRoot(site));
  assert.equal(
    docsRoot('https://ifhover.github.io/leaf-ui').href,
    'https://ifhover.github.io/leaf-ui/',
  );
  assert.equal(docsRoot('http://127.0.0.1:1234/docs/').href, 'http://127.0.0.1:1234/docs/');
});

test('resolve installed packages independently and fall back cleanly when absent', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'leaf-ui-skill-test-'));
  try {
    for (const [app, version, installedPackage] of [
      ['old', '0.2.0', '@sudden3/leaf-ui'],
      ['new', '0.5.0', '@ifhover/leaf-ui'],
    ]) {
      const directory = path.join(root, app);
      const dependency = path.join(directory, 'node_modules', installedPackage);
      await mkdir(dependency, { recursive: true });
      await writeFile(
        path.join(directory, 'package.json'),
        JSON.stringify({ dependencies: { [installedPackage]: '^0.1.0' } }),
      );
      await writeFile(
        path.join(dependency, 'package.json'),
        JSON.stringify({
          name: installedPackage,
          version,
          types: './dist/esm/index.d.ts',
          exports: { './package.json': './package.json' },
        }),
      );
      const resolved = await resolveInstallation(directory);
      assert.equal(resolved.package, installedPackage);
      assert.equal(resolved.version, version);
      assert.equal(resolved.typesPath, path.join(dependency, 'dist/esm/index.d.ts'));
      assert.deepEqual(await tryResolveInstallation(directory), resolved);
    }
    await assert.rejects(resolveInstallation(root), /Cannot resolve/);
    assert.equal(await tryResolveInstallation(root), null);
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('an application resolving both scopes must select the package matching its imports', async () => {
  const root = await mkdtemp(path.join(tmpdir(), 'leaf-ui-two-scopes-test-'));
  try {
    for (const [name, version] of [
      ['@ifhover/leaf-ui', '0.5.0'],
      ['@sudden3/leaf-ui', '0.4.2'],
    ]) {
      const dependency = path.join(root, 'node_modules', name);
      await mkdir(dependency, { recursive: true });
      await writeFile(
        path.join(dependency, 'package.json'),
        JSON.stringify({
          name,
          version,
          exports: { './package.json': './package.json' },
        }),
      );
      assert.equal((await resolveInstallation(root, name)).package, name);
      assert.equal((await resolveInstallation(root, name)).version, version);
    }
    await assert.rejects(resolveInstallation(root), /Both Leaf UI packages/);
    await assert.rejects(tryResolveInstallation(root), /Both Leaf UI packages/);
    await assert.rejects(
      resolveInstallation(root, 'another-package'),
      /Unsupported Leaf UI package/,
    );
  } finally {
    await rm(root, { recursive: true, force: true });
  }
});

test('queryDocs retrieves latest documentation without requiring local package installation', async () => {
  const requests = [];
  const result = await queryDocs({
    api: 'Button',
    fetcher: async (url, options) => {
      requests.push(url.href);
      assert.equal(options.redirect, 'error');
      return legacyResponse(url, index(), markdown());
    },
  });
  assert.deepEqual(requests, [
    'https://ifhover.github.io/leaf-ui/api/index.json',
    'https://ifhover.github.io/leaf-ui/ai/v1/index.json',
    'https://ifhover.github.io/leaf-ui/en/components/button.md',
  ]);
  assert.equal(result.metadata.package, packageName);
  assert.equal(result.metadata.version, latestVersion);
  assert.equal(result.metadata.installed, undefined);
  assert.equal(result.mode, 'legacy-page');
  assert.match(result.notice, /complete original Markdown/);
});

test('missing export rejects directly on the API index', async () => {
  const requests = [];
  await assert.rejects(
    queryDocs({
      api: 'MissingWidget',
      fetcher: async (url) => {
        requests.push(url.href);
        return Response.json(index());
      },
    }),
    /MissingWidget is not exported/,
  );
  assert.equal(requests.length, 1);
  assert.equal(requests[0], 'https://ifhover.github.io/leaf-ui/api/index.json');
});

test('reject mismatched schema, unsupported package or altered Markdown header', async () => {
  for (const badIndex of [
    { ...index(), schemaVersion: 2 },
    { ...index(), package: 'another-package' },
  ])
    await assert.rejects(
      queryDocs({
        api: 'Button',
        fetcher: async () => Response.json(badIndex),
      }),
      /does not match supported/,
    );
  await assert.rejects(
    queryDocs({
      api: 'Button',
      fetcher: async (url) => legacyResponse(url, index('1.2.3'), markdown('1.2.4')),
    }),
    /does not identify/,
  );
});

test('language fallback returns available Chinese documentation when English is absent', async () => {
  const data = index();
  data.pages = data.pages.filter((page) => page.language === 'zh');
  const result = await queryDocs({
    api: 'Button',
    fetcher: async (url) => legacyResponse(url, data, markdown()),
  });
  assert.equal(result.page, 'https://ifhover.github.io/leaf-ui/components/button.md');
});

test('exported types and guides resolve to their single page', async () => {
  const data = index(latestVersion, 'ButtonProps');
  data.exports[0].kind = 'type';
  data.pages.push({ id: 'guide/ssr', language: 'en', markdown: 'en/guide/ssr.md', symbols: [] });
  const fetcher = async (url) => legacyResponse(url, data, markdown());
  assert.match((await queryDocs({ api: 'ButtonProps', fetcher })).page, /button\.md$/);
  assert.match((await queryDocs({ guide: 'ssr', fetcher })).page, /guide\/ssr\.md$/);
});

test('design guidance returns the exact bilingual original without component-data requests', async () => {
  for (const language of ['en', 'zh']) {
    const data = index();
    const document = `${language === 'en' ? 'en/' : ''}guide/design-standards.md`;
    data.pages.push({ id: 'guide/design-standards', language, markdown: document, symbols: [] });
    const original = `${markdown()}\n\n## ${language === 'en' ? 'Color roles' : '颜色角色'}\n\nUse \`--leaf-color-surface-muted\` and retain user overrides.\n\n\`\`\`css\n.page { gap: var(--leaf-spacing-lg); }\n\`\`\`\n`;
    const requests = [];
    const result = await queryDocs({
      guide: 'design-standards',
      lang: language,
      fetcher: async (url) => {
        requests.push(url.href);
        return url.pathname.endsWith('/api/index.json')
          ? Response.json(data)
          : new Response(original);
      },
    });
    const root = 'https://ifhover.github.io/leaf-ui/';
    assert.deepEqual(requests, [`${root}api/index.json`, `${root}${document}`]);
    assert.equal(result.mode, 'page');
    assert.equal(result.markdown, original);
  }
});

test('network failures and malicious page paths are blocked cleanly', async () => {
  await assert.rejects(
    queryDocs({
      api: 'Button',
      fetcher: async () => new Response('', { status: 404 }),
    }),
    /returned 404/,
  );
  const root = new URL('https://ifhover.github.io/leaf-ui/');
  for (const invalid of [
    '../other/components/button.md',
    '/components/button.md',
    'https://example.com/a.md',
    '%2e%2e/a.md',
    'en/../../a.md',
  ])
    assert.throws(() => pageUrl(root, invalid), /invalid Markdown path/);
  const data = index();
  data.pages[0].markdown = '../other/components/button.md';
  let calls = 0;
  await assert.rejects(
    queryDocs({
      api: 'Button',
      fetcher: async () => {
        calls++;
        return Response.json(data);
      },
    }),
    /invalid Markdown path/,
  );
  assert.equal(calls, 1);
});
