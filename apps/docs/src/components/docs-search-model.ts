import type { SidebarData } from '@rspress/core';
import type { PageSearcher } from '@rspress/core/dist/theme/components/Search/logic/search.js';
import type { DefaultMatchResultItem } from '@rspress/core/theme-original';
import type { componentCatalog } from './component-catalog';

type Catalog = typeof componentCatalog;
type Searcher = Pick<PageSearcher, 'init' | 'match'>;
export type SearchResponse = DefaultMatchResultItem[] | 'error';

function normalize(value: string) {
  return value.toLowerCase().replace(/[\s_-]+/g, '');
}

export function matchesComponentQuery(query: string, text: string) {
  const normalizedText = normalize(text);
  return query
    .trim()
    .split(/\s+/)
    .every((word) => normalizedText.includes(normalize(word)));
}

export function filterComponentSidebar(items: SidebarData, query: string, catalog: Catalog) {
  if (!query.trim()) return items;
  const filtered: SidebarData = [];
  for (const item of items) {
    if ('items' in item) {
      const children = filterComponentSidebar(item.items, query, catalog);
      if (children.length) {
        filtered.push({ ...item, items: children, collapsed: false, collapsible: false });
      }
    } else if ('link' in item) {
      const slug = item.link
        .split('/')
        .pop()
        ?.replace(/\.html$/, '');
      const label = catalog.find((entry) => entry[2] === slug)?.[1];
      if (matchesComponentQuery(query, [item.text, item.tag, slug, label].join(' '))) {
        filtered.push(item);
      }
    }
  }
  return filtered;
}

function componentResult(
  [name, label, slug]: Catalog[number],
  query: string,
  english: boolean,
): DefaultMatchResultItem {
  const title = english ? name : `${name} ${label}`;
  const highlight = !english && normalize(query) === normalize(label) ? label : name;
  return {
    type: 'title',
    link: `${english ? '/en' : ''}/components/${slug}`,
    title,
    header: title,
    query,
    // Rspress uses a character offset but a byte length for the highlighted text.
    highlightInfoList: [
      { start: title.indexOf(highlight), length: new TextEncoder().encode(highlight).length },
    ],
  };
}

export function createDocsSearch(
  createSearcher: () => Searcher,
  catalog: Catalog,
  english: boolean,
) {
  const aliases = new Map<string, Catalog[number]>();
  for (const component of catalog) {
    const [name, label, slug] = component;
    for (const alias of [name, label, slug]) aliases.set(normalize(alias), component);
  }

  let initialized: Promise<Searcher> | undefined;
  async function initialize() {
    const searcher = createSearcher();
    await searcher.init();
    return searcher;
  }

  return async (value: string): Promise<DefaultMatchResultItem[]> => {
    // Rspress caches rejected fetch promises. A retry must create a fresh provider.
    initialized ??= initialize().catch((error) => {
      initialized = undefined;
      throw error;
    });
    const searcher = await initialized;
    const query = value.trim();
    if (!query) return [];

    const key = normalize(query);
    const component = aliases.get(key);
    // Only canonicalize component aliases. Keep spaces and punctuation in full-text queries.
    const keyword = component && key === normalize(component[0]) ? component[0] : query;
    const [local] = await searcher.match(keyword);
    const results = new Map<string, DefaultMatchResultItem>();
    if (component) {
      const exact = componentResult(component, query, english);
      results.set(exact.link, exact);
    }
    if (local?.renderType === 'default') {
      for (const hit of local.result) {
        if (!results.has(hit.link)) results.set(hit.link, hit);
      }
    }
    return [...results.values()];
  };
}

/** Cancelling a query also invalidates any pending Enter navigation, even during index loading. */
export function scheduleDocsSearch(
  search: ReturnType<typeof createDocsSearch>,
  { value, submit }: { value: string; submit: boolean },
  show: (response: SearchResponse) => void,
  openResult: (link: string) => void,
) {
  const query = value.trim();
  let cancelled = false;
  const timer = setTimeout(
    () => {
      search(query).then(
        (matches) => {
          if (cancelled) return;
          if (submit && query && matches[0]) openResult(matches[0].link);
          else show(matches);
        },
        () => {
          if (!cancelled) show('error');
        },
      );
    },
    submit || !query ? 0 : 150,
  );
  return () => {
    cancelled = true;
    clearTimeout(timer);
  };
}
