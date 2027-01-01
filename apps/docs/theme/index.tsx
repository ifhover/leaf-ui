import '@fontsource-variable/inter';
import '@ifhover/leaf-ui/fonts.css';
import '@ifhover/leaf-ui/styles.css';
import './index.scss';
import './tailwind.css';
import { useLocation, useNavigationType, usePage } from '@rspress/core/runtime';
import {
  getCustomMDXComponent,
  type LayoutProps,
  Layout as RspressLayout,
} from '@rspress/core/theme-original';
import { Children, type ComponentProps, useLayoutEffect, useRef, ViewTransition } from 'react';
import { DocsSearchProvider } from '../src/components/docs-search';
import { DocsTable } from '../src/components/docs-table';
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
  const navigationType = useNavigationType();
  const shell = useRef<HTMLDivElement>(null);
  const previousRoute = useRef(page.routePath);

  // History traversal can commit synchronously, outside React's view transition.
  useLayoutEffect(() => {
    if (previousRoute.current === page.routePath) return;
    previousRoute.current = page.routePath;
    if (navigationType !== 'POP' && 'startViewTransition' in document) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const main = shell.current?.querySelector('main');
    const fade = main?.animate([{ opacity: 0 }, { opacity: 1 }], {
      duration: 180,
      easing: 'ease-in-out',
    });
    return () => fade?.cancel();
  }, [navigationType, page.routePath]);

  const isHome = page.pageType === 'home';
  // Separate snapshots keep each page at its own scroll offset when Rspress scrolls to the top.
  const transitionName = `leaf-page${pathname.replace(/\W/g, '-')}`;
  const components = {
    ...(/\/components\//.test(pathname) && { h1: ComponentHeading }),
    ...(!import.meta.env.SSG_MD && { table: DocsTable }),
    ...props.components,
  };

  const content = (
    <div
      ref={shell}
      className={isHome ? 'leaf-docs-shell leaf-docs-shell--home' : 'leaf-docs-shell'}
    >
      <RspressLayout {...props} components={components} />
    </div>
  );

  return (
    <DocsThemeProvider>
      <DocsSearchProvider>
        {/* The Markdown renderer skips the entire subtree of a ViewTransition. */}
        {import.meta.env.SSG_MD ? (
          content
        ) : (
          <ViewTransition name={transitionName} default="leaf-page">
            {content}
          </ViewTransition>
        )}
      </DocsSearchProvider>
    </DocsThemeProvider>
  );
}
