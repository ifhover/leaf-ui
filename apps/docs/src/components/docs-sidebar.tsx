import './docs-sidebar.scss';
import { useLocation, withBase } from '@rspress/core/runtime';
import { Link, Sidebar as RspressSidebar } from '@rspress/core/theme-original';
import { useDocsSearch } from './docs-search';
import { useDocsLocale } from './i18n';
import { SearchButton } from './search-button';
import { VersionSwitcher } from './version-switcher';

export function DocsSidebar() {
  const { t, url } = useDocsLocale();
  const { pathname } = useLocation();
  const { setFocused } = useDocsSearch();
  const isComponents = /\/components(?:\/|$)/.test(pathname);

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
      <div className="leaf-doc-sidebar__search">
        <SearchButton setFocused={setFocused} />
      </div>
      <nav
        className="leaf-doc-sidebar__body rp-scrollbar"
        aria-label={
          isComponents ? t('组件菜单', 'Component menu') : t('文档菜单', 'Documentation menu')
        }
      >
        <RspressSidebar />
      </nav>
    </div>
  );
}
