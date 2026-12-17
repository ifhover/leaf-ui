import { Button, Input, Modal } from '@ifhover/leaf-ui';
import { PageSearcher } from '@rspress/core/dist/theme/components/Search/logic/search.js';
import { NoSearchResult } from '@rspress/core/dist/theme/components/Search/NoSearchResult.js';
import { SuggestItem } from '@rspress/core/dist/theme/components/Search/SuggestItem.js';
import { NoSSR, usePage, useSite } from '@rspress/core/runtime';
import { useLinkNavigate } from '@rspress/core/theme-original';
import { Search } from 'lucide-react';
import {
  createContext,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { componentCatalog } from './component-catalog';
import { createDocsSearch, type SearchResponse, scheduleDocsSearch } from './docs-search-model';
import { useDocsLocale } from './i18n';

type DocsSearchContextValue = {
  openSearch: () => void;
  setFocused: (focused: boolean) => void;
};

const DocsSearchContext = createContext<DocsSearchContextValue>({
  openSearch: () => {},
  setFocused: () => {},
});

export function useDocsSearch() {
  return useContext(DocsSearchContext);
}

function SearchContent({
  search,
  input,
  close,
}: {
  search: ReturnType<typeof createDocsSearch>;
  input: RefObject<HTMLInputElement | null>;
  close: () => void;
}) {
  const { t } = useDocsLocale();
  const navigate = useLinkNavigate();
  const [request, setRequest] = useState({ value: '', submit: false });
  const [response, setResponse] = useState<SearchResponse>();
  const [active, setActive] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  const results = Array.isArray(response) ? response : [];
  const query = request.value.trim();

  function update(value: string, submit = false) {
    setRequest({ value, submit });
    setResponse(undefined);
    setActive(0);
  }

  const openResult = useCallback(
    (link: string) => {
      close();
      void navigate(link);
    },
    [close, navigate],
  );

  useEffect(
    () => scheduleDocsSearch(search, request, setResponse, openResult),
    [search, request, openResult],
  );

  function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    if (event.nativeEvent.isComposing) {
      event.stopPropagation();
      return;
    }
    if (event.defaultPrevented || !query) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      const current = results[active];
      if (current) {
        openResult(current.link);
      } else if (!response && !request.submit) {
        update(request.value, true);
      }
      return;
    }
    if (!results.length || (event.key !== 'ArrowDown' && event.key !== 'ArrowUp')) return;
    event.preventDefault();
    const offset = event.key === 'ArrowDown' ? 1 : -1;
    const next = (active + offset + results.length) % results.length;
    setActive(next);
    list.current?.children[next]?.scrollIntoView?.({ block: 'nearest' });
  }

  return (
    <>
      <Input
        ref={input}
        style={{ width: '100%' }}
        value={request.value}
        prefix={<Search size={16} />}
        allowClear
        inputMode="search"
        autoComplete="off"
        spellCheck={false}
        aria-label={t('搜索文档', 'Search documentation')}
        placeholder={t('搜索组件、指南或 API', 'Search components, guides or APIs')}
        onChange={(event) => update(event.target.value)}
        onKeyDown={handleKeyDown}
      />
      {response === 'error' ? (
        <p role="alert">
          {t('搜索暂时不可用。', 'Search is temporarily unavailable. ')}
          <Button
            size="sm"
            onClick={() => {
              update(request.value);
              input.current?.focus();
            }}
          >
            {t('重试', 'Retry')}
          </Button>
        </p>
      ) : query && !response ? (
        <p role="status">{t('正在搜索…', 'Searching…')}</p>
      ) : query && !results.length ? (
        <NoSearchResult query={query} />
      ) : null}
      {results.length > 0 && (
        <ul
          ref={list}
          className="rp-scrollbar"
          aria-label={t('搜索结果', 'Search results')}
          style={{
            maxHeight: 'min(50dvh, 480px)',
            overflowY: 'auto',
            padding: 0,
            margin: '8px 0 0',
          }}
        >
          {results.map((suggestion, index) => (
            <SuggestItem
              key={suggestion.link}
              suggestion={suggestion}
              isCurrent={index === active}
              closeSearch={close}
              setCurrentSuggestionIndex={() => {}}
              onMouseMove={() => setActive(index)}
              inCurrentDocIndex
              scrollTo={() => {}}
            />
          ))}
        </ul>
      )}
    </>
  );
}

/** 全局仅挂载一次搜索面板，供顶部导航与文档侧边栏共用。 */
export function DocsSearchProvider({ children }: { children: ReactNode }) {
  const {
    page: { lang, version },
  } = usePage();
  const { site } = useSite();
  const { english, t } = useDocsLocale();
  const input = useRef<HTMLInputElement>(null);
  const [focused, setFocused] = useState(false);
  const openSearch = useCallback(() => setFocused(true), []);
  const close = useCallback(() => setFocused(false), []);
  const value = useMemo(() => ({ openSearch, setFocused }), [openSearch]);
  const search = useMemo(
    () =>
      createDocsSearch(
        () => new PageSearcher({ ...site.search, currentLang: lang, currentVersion: version }),
        componentCatalog,
        english,
      ),
    [site.search, lang, version, english],
  );

  useEffect(() => {
    function shortcut(event: globalThis.KeyboardEvent) {
      if (event.defaultPrevented || event.isComposing || event.repeat) return;
      if ((event.ctrlKey || event.metaKey) && event.code === 'KeyK') {
        event.preventDefault();
        setFocused((open) => !open);
      }
    }
    document.addEventListener('keydown', shortcut);
    return () => document.removeEventListener('keydown', shortcut);
  }, []);

  return (
    <DocsSearchContext.Provider value={value}>
      {children}
      <NoSSR>
        <Modal
          open={focused}
          onClose={close}
          title={t('搜索文档', 'Search documentation')}
          initialFocus={input}
          width={560}
          style={{ alignSelf: 'flex-start', marginTop: 'min(6dvh, 56px)' }}
          footer={null}
          destroyOnClose
        >
          {focused && (
            <SearchContent key={`${lang}:${version}`} search={search} close={close} input={input} />
          )}
        </Modal>
      </NoSSR>
    </DocsSearchContext.Provider>
  );
}
