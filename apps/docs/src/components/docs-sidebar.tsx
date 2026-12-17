import './docs-sidebar.scss';
import { useLocation, useSidebarDynamic, withBase } from '@rspress/core/runtime';
import { Link, SidebarList } from '@rspress/core/theme-original';
import { useRef, useState } from 'react';
import { componentCatalog } from './component-catalog';
import { ComponentFilter } from './component-filter';
import { useDocsSearch } from './docs-search';
import { filterComponentSidebar } from './docs-search-model';
import { useDocsLocale } from './i18n';
import { SearchButton } from './search-button';

export function DocsSidebar() {
  const { t, url } = useDocsLocale();
  const { pathname } = useLocation();
  const { setFocused } = useDocsSearch();
  const isComponents = /\/components(?:\/|$)/.test(pathname);
  const [sidebar, setSidebar] = useSidebarDynamic();
  const [query, setQuery] = useState('');
  const body = useRef<HTMLElement>(null);
  const items = isComponents ? filterComponentSidebar(sidebar, query, componentCatalog) : sidebar;

  return (
    <div className="leaf-doc-sidebar">
      <div className="leaf-doc-sidebar__header">
        <div className="leaf-doc-sidebar__brand">
          <Link
            href={url('/')}
            className="leaf-doc-sidebar__logo"
            aria-label={t('Leaf UI 首页', 'Leaf UI home')}
          >
            <img src={withBase('/leaf.svg')} width={24} height={24} alt="" data-no-zoom />
            <span className="leaf-doc-sidebar__wordmark">Leaf UI</span>
          </Link>
        </div>
      </div>
      <div className="leaf-doc-sidebar__search">
        <SearchButton setFocused={setFocused} />
      </div>
      {isComponents && (
        <div className="leaf-doc-sidebar__filter">
          <ComponentFilter
            value={query}
            onChange={(value) => {
              setQuery(value);
              if (body.current) body.current.scrollTop = 0;
            }}
            label={t('过滤组件菜单', 'Filter component menu')}
          />
        </div>
      )}
      <nav
        ref={body}
        className="leaf-doc-sidebar__body rp-scrollbar"
        aria-label={
          isComponents ? t('组件菜单', 'Component menu') : t('文档菜单', 'Documentation menu')
        }
      >
        <SidebarList sidebarData={items} setSidebarData={setSidebar} />
        {isComponents && query.trim() && !items.length && (
          <p role="status">{t('没有匹配的组件', 'No matching components')}</p>
        )}
      </nav>
    </div>
  );
}
