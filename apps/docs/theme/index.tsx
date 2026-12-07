import '@fontsource-variable/inter';
import '@ifhover/leaf-ui/fonts.css';
import '@ifhover/leaf-ui/styles.css';
import './index.scss';
import './tailwind.css';
import { useFrontmatter, usePage } from '@rspress/core/runtime';
import { type LayoutProps, Layout as RspressLayout } from '@rspress/core/theme-original';
import { DocTopBar } from '../src/components/docs-nav';
import { DocsSearchProvider } from '../src/components/docs-search';
import { DocsThemeProvider } from '../src/components/docs-theme';
import { VersionSwitcher } from '../src/components/version-switcher';

export * from '@rspress/core/theme-original';
export { CodeButtonGroup } from '../src/components/code-button-group';
export { DocsNav as Nav } from '../src/components/docs-nav';
export { DocsSidebar as Sidebar } from '../src/components/docs-sidebar';
export { SearchButton } from '../src/components/search-button';
export { SwitchAppearance } from '../src/components/switch-appearance';
export { HomeLayout } from './home-layout';

function DocsShell(props: LayoutProps) {
  const { page } = usePage();
  const { frontmatter } = useFrontmatter();
  const isHome = page.pageType === 'home';
  const isDocSplit =
    (page.pageType === 'doc' || page.pageType === 'doc-wide') &&
    (frontmatter?.sidebar ?? true) === true;

  const shellClassName = [
    'leaf-docs-shell',
    isDocSplit ? 'leaf-docs-shell--doc-split' : 'leaf-docs-shell--top-nav',
    isHome ? 'leaf-docs-shell--home' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellClassName}>
      <RspressLayout
        {...props}
        afterNavTitle={
          <>
            <VersionSwitcher />
            {props.afterNavTitle}
          </>
        }
        beforeDocContent={
          isDocSplit ? (
            <>
              <DocTopBar />
              {props.beforeDocContent}
            </>
          ) : (
            props.beforeDocContent
          )
        }
      />
    </div>
  );
}

export function Layout(props: LayoutProps) {
  return (
    <DocsThemeProvider>
      <DocsSearchProvider>
        <DocsShell {...props} />
      </DocsSearchProvider>
    </DocsThemeProvider>
  );
}
