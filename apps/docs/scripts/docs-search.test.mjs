import assert from 'node:assert/strict';
import test from 'node:test';
import { componentCatalog } from '../src/components/component-catalog.ts';
import {
  createDocsSearch,
  filterComponentSidebar,
  matchesComponentQuery,
  scheduleDocsSearch,
} from '../src/components/docs-search-model.ts';

function searchWithResults(result, english = false) {
  return createDocsSearch(
    () => ({ init: async () => {}, match: async () => [{ renderType: 'default', result }] }),
    componentCatalog,
    english,
  );
}

test('catalog names and aliases lead to the component page in the current language', async () => {
  for (const english of [false, true]) {
    const prefix = english ? '/en' : '';
    const search = searchWithResults([{ link: `${prefix}/api/` }], english);
    for (const [name, label, slug] of componentCatalog) {
      for (const query of [name, label, slug]) {
        const results = await search(query);
        assert.equal(results[0].link, `${prefix}/components/${slug}`, query);
      }
    }
  }
});

test('canonicalize component names, keep distinct anchors and preserve full-text queries', async () => {
  const keywords = [];
  const hits = [
    { link: '/components/input-number' },
    { link: '/components/input' },
    { link: '/components/input#input-api' },
    { link: '/components/input#input-api' },
  ];
  const search = createDocsSearch(
    () => ({
      init: async () => {},
      async match(keyword) {
        keywords.push(keyword);
        return [{ renderType: 'default', result: hits }];
      },
    }),
    componentCatalog,
    false,
  );
  assert.deepEqual(
    (await search(' Input ')).map((hit) => hit.link),
    ['/components/input', '/components/input-number', '/components/input#input-api'],
  );
  for (const query of ['input-number', ' Input Number ', 'INPUT_NUMBER']) {
    assert.equal((await search(query))[0].link, '/components/input-number');
    assert.ok(matchesComponentQuery(query, 'InputNumber'));
  }
  await search('  CSS color-mix  ');
  assert.deepEqual(await search('   '), []);
  assert.deepEqual(keywords, [
    'Input',
    'InputNumber',
    'InputNumber',
    'InputNumber',
    'CSS color-mix',
  ]);
});

test('Enter submits the latest input immediately and ignores late results after clearing or closing', async ({
  mock,
}) => {
  mock.timers.enable({ apis: ['setTimeout'] });
  const pending = Promise.withResolvers();
  const shown = [];
  const opened = [];
  const schedule = (value, submit) =>
    scheduleDocsSearch(
      (query) => {
        if (query === 'Table') return pending.promise;
        return Promise.resolve(query ? [{ link: `/components/${query.toLowerCase()}` }] : []);
      },
      { value, submit },
      (hits) => shown.push(hits),
      (link) => opened.push(link),
    );
  const cancelOld = schedule('Table', false);
  mock.timers.tick(150);
  cancelOld();
  const cancelDebounce = schedule('Select', false);
  cancelDebounce();
  const submit = schedule('Select', true);
  mock.timers.tick(0);
  await Promise.resolve();
  assert.deepEqual(opened, ['/components/select']);
  submit();

  const close = schedule('Table', true);
  mock.timers.tick(0);
  close();
  schedule('  ', true);
  mock.timers.tick(150);
  pending.resolve([{ link: '/components/table' }]);
  await pending.promise;
  assert.deepEqual(shown, [[]]);
  assert.deepEqual(opened, ['/components/select']);
});

test('a failed initialization can be retried and concurrent queries share the next index', async () => {
  let attempts = 0;
  const search = createDocsSearch(
    () => {
      const attempt = ++attempts;
      return {
        async init() {
          if (attempt === 1) throw new Error('offline');
        },
        match: async () => [],
      };
    },
    componentCatalog,
    false,
  );
  await assert.rejects(search('Table'), /offline/);
  const [table, select] = await Promise.all([search('Table'), search('Select')]);
  assert.equal(attempts, 2);
  assert.equal(table[0].link, '/components/table');
  assert.equal(select[0].link, '/components/select');
});

test('sidebar filtering expands only matching groups without mutating their collapse state', () => {
  const tree = { text: 'TreeSelect', link: '/en/components/tree-select.html' };
  const sidebar = [
    {
      text: 'Input',
      collapsed: true,
      items: [tree, { text: 'Input', link: '/en/components/input' }],
    },
    { text: 'General', items: [{ text: 'Button', link: '/en/components/button' }] },
  ];
  for (const query of ['树选择器', 'TREE_select', 'tree select']) {
    const filtered = filterComponentSidebar(sidebar, query, componentCatalog);
    assert.deepEqual(filtered, [
      { text: 'Input', collapsed: false, collapsible: false, items: [tree] },
    ]);
  }
  assert.deepEqual(filterComponentSidebar(sidebar, 'nothing here', componentCatalog), []);
  assert.equal(filterComponentSidebar(sidebar, ' ', componentCatalog), sidebar);
  assert.equal(sidebar[0].collapsed, true);
  assert.equal(sidebar[0].items.length, 2);
});
