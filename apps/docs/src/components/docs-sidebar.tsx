import './docs-sidebar.scss';
import { Scrollbar } from '@ifhover/leaf-ui';
import { useLocation, useSidebarDynamic } from '@rspress/core/runtime';
import { SidebarList } from '@rspress/core/theme-original';
import { useRef, useState } from 'react';
import { componentCatalog } from './component-catalog';
import { ComponentFilter } from './component-filter';
import { filterComponentSidebar } from './docs-search-model';
import { useDocsLocale } from './i18n';

export function DocsSidebar() {
  const { t } = useDocsLocale();
  const { pathname } = useLocation();
  const isComponents = /\/components(?:\/|$)/.test(pathname);
  const [sidebar, setSidebar] = useSidebarDynamic();
  const [query, setQuery] = useState('');
  const body = useRef<HTMLDivElement>(null);
  const items = isComponents ? filterComponentSidebar(sidebar, query, componentCatalog) : sidebar;

  return (
    <div className="leaf-doc-sidebar">
      {isComponents && (
        <div className="leaf-doc-sidebar__filter">
          <ComponentFilter
            value={query}
            onChange={(value) => {
              setQuery(value);
              if (body.current) body.current.scrollTop = 0;
            }}
            label={t('筛选组件', 'Filter components')}
          />
        </div>
      )}
      <Scrollbar
        ref={body}
        className="leaf-doc-sidebar__body"
        viewportClassName="leaf-doc-sidebar__viewport"
        orientation="vertical"
        size="sm"
        role="navigation"
        aria-label={
          isComponents ? t('组件菜单', 'Component menu') : t('文档菜单', 'Documentation menu')
        }
      >
        <SidebarList sidebarData={items} setSidebarData={setSidebar} />
        {isComponents && query.trim() && !items.length && (
          <p role="status">{t('没有匹配的组件', 'No matching components')}</p>
        )}
      </Scrollbar>
    </div>
  );
}
