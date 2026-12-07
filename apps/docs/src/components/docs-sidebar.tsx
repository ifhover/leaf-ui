import './docs-sidebar.scss';
import type { SidebarData } from '@rspress/core';
import { useLocation, useSidebarDynamic, withBase } from '@rspress/core/runtime';
import { Link, Sidebar as RspressSidebar, SidebarList } from '@rspress/core/theme-original';
import { useRef, useState } from 'react';
import { ComponentFilter, matchesComponentQuery } from './component-filter';
import { useDocsLocale } from './i18n';
import { VersionSwitcher } from './version-switcher';

function filterSidebar(items: SidebarData, query: string): SidebarData {
  const filtered: SidebarData = [];
  for (const item of items) {
    if ('items' in item) {
      const children = filterSidebar(item.items, query);
      if (children.length) {
        filtered.push({ ...item, items: children, collapsed: false, collapsible: false });
      }
    } else if (
      'link' in item &&
      matchesComponentQuery(query, `${item.text} ${item.tag ?? ''} ${item.link.split('/').pop()}`)
    ) {
      filtered.push(item);
    }
  }
  return filtered;
}

export function DocsSidebar() {
  const { t, url } = useDocsLocale();
  const { pathname } = useLocation();
  const [sidebar, setSidebar] = useSidebarDynamic();
  const [query, setQuery] = useState('');
  const bodyRef = useRef<HTMLElement>(null);
  const isComponents = /\/components(?:\/|$)/.test(pathname);
  const filtered = isComponents && query.trim() ? filterSidebar(sidebar, query) : sidebar;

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
          <VersionSwitcher />
        </div>
      </div>
      {isComponents && (
        <div className="leaf-doc-sidebar__filter">
          <ComponentFilter
            value={query}
            onChange={(value) => {
              setQuery(value);
              if (bodyRef.current) bodyRef.current.scrollTop = 0;
            }}
            label={t('过滤组件菜单', 'Filter component menu')}
          />
        </div>
      )}
      <nav
        className="leaf-doc-sidebar__body rp-scrollbar"
        aria-label={
          isComponents ? t('组件菜单', 'Component menu') : t('文档菜单', 'Documentation menu')
        }
        ref={bodyRef}
      >
        {isComponents ? (
          <>
            <SidebarList sidebarData={filtered} setSidebarData={setSidebar} />
            {filtered.length === 0 && (
              <p className="leaf-doc-sidebar__empty" role="status">
                {t('没有匹配的组件', 'No matching components')}
              </p>
            )}
          </>
        ) : (
          <RspressSidebar />
        )}
      </nav>
    </div>
  );
}
