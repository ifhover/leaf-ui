import '@fontsource-variable/inter';
import '@ifhover/leaf-ui/fonts.css';
import '@ifhover/leaf-ui/styles.css';
import './index.scss';
import './tailwind.css';
import { useLocation, usePage } from '@rspress/core/runtime';
import {
  getCustomMDXComponent,
  type LayoutProps,
  Layout as RspressLayout,
} from '@rspress/core/theme-original';
import { Children, type ComponentProps } from 'react';
import { DocsSearchProvider } from '../src/components/docs-search';
import { DocsThemeProvider } from '../src/components/docs-theme';

export * from '@rspress/core/theme-original';
export { CodeButtonGroup } from '../src/components/code-button-group';
export { DocsNav as Nav } from '../src/components/docs-nav';
export { DocsSidebar as Sidebar } from '../src/components/docs-sidebar';
export { SearchButton } from '../src/components/search-button';
export { SwitchAppearance } from '../src/components/switch-appearance';
export { HomeLayout } from './home-layout';

const { h1: Heading } = getCustomMDXComponent();

function ComponentHeading({ children, ...props }: ComponentProps<'h1'>) {
  return (
    <Heading {...props}>
      {Children.map(children, (child) => {
        // Keep Rspress's anchor and any rich heading content intact.
        if (typeof child !== 'string') return child;
        const match = /^([A-Z][\w.]*)(?:\s+(.+))?$/.exec(child);
        if (!match) return child;
        return (
          <>
            <span className="leaf-doc-name">{match[1]}</span>
            {match[2] && <span className="leaf-doc-alias"> {match[2]}</span>}
          </>
        );
      })}
    </Heading>
  );
}

export function Layout(props: LayoutProps) {
  const { page } = usePage();
  const { pathname } = useLocation();
  const isHome = page.pageType === 'home';
  const components = /\/components\//.test(pathname)
    ? { h1: ComponentHeading, ...props.components }
    : props.components;

  return (
    <DocsThemeProvider>
      <DocsSearchProvider>
        <div className={isHome ? 'leaf-docs-shell leaf-docs-shell--home' : 'leaf-docs-shell'}>
          <RspressLayout {...props} components={components} />
        </div>
      </DocsSearchProvider>
    </DocsThemeProvider>
  );
}
