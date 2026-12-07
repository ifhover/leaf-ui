import { NoSSR } from '@rspress/core/runtime';
import { SearchPanel } from '@rspress/core/theme-original';
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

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

/** 全局仅挂载一次搜索面板，供顶部导航与文档侧边栏共用。 */
export function DocsSearchProvider({ children }: { children: ReactNode }) {
  const [focused, setFocused] = useState(false);
  const openSearch = useCallback(() => setFocused(true), []);
  const value = useMemo(() => ({ openSearch, setFocused }), [openSearch]);

  return (
    <DocsSearchContext.Provider value={value}>
      {children}
      <NoSSR>
        <SearchPanel focused={focused} setFocused={setFocused} />
      </NoSSR>
    </DocsSearchContext.Provider>
  );
}
