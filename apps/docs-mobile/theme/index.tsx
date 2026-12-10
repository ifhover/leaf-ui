import '@ifhover/leaf-ui-mobile/style.css';
import './index.scss';
import { removeBase, useHead, useLocation, usePage } from '@rspress/core/runtime';
import { type LayoutProps, Link, Layout as RspressLayout } from '@rspress/core/theme-original';
import { useEffect, useState } from 'react';
import { DevicePreview } from '../src/components/device-preview';
import { MobileCatalogScene } from '../src/components/mobile-catalog-scene';
import { MobileStandaloneShell } from '../src/components/mobile-standalone-shell';
import {
  isMobileGuidePath,
  isMobileIntroPath,
  MOBILE_COMPONENTS,
  matchMobileComponent,
} from '../src/demos/registry';
import { MOBILE_TEMPLATES, matchMobileTemplate } from '../src/templates/registry';

export * from '@rspress/core/theme-original';
export { MobileNav as Nav } from '../src/components/mobile-nav';
export { MobileOutline as Outline } from '../src/components/mobile-outline';

const MOBILE_VIEWPORT_QUERY = '(max-width: 767px)';

function ComponentQuickBar({
  activeId,
  activeTemplateId,
  activeGuidePath,
}: {
  activeId?: string;
  activeTemplateId?: string;
  activeGuidePath?: string;
}) {
  if (activeTemplateId) {
    return (
      <nav className="leaf-m-quickbar rp-not-doc" aria-label="切换页面模板">
        {MOBILE_TEMPLATES.map((item) => (
          <Link
            key={item.id}
            href={item.path}
            className="leaf-m-quickbar__item"
            data-active={item.id === activeTemplateId ? 'true' : undefined}
          >
            {item.title}
          </Link>
        ))}
      </nav>
    );
  }

  return (
    <nav className="leaf-m-quickbar rp-not-doc" aria-label="切换文档">
      <Link
        href="/"
        className="leaf-m-quickbar__item"
        data-active={!activeId && !activeGuidePath ? 'true' : undefined}
      >
        介绍
      </Link>
      <Link
        href="/guide/getting-started"
        className="leaf-m-quickbar__item"
        data-active={activeGuidePath?.startsWith('/guide/getting-started') ? 'true' : undefined}
      >
        快速上手
      </Link>
      <Link
        href="/guide/theming"
        className="leaf-m-quickbar__item"
        data-active={activeGuidePath?.startsWith('/guide/theming') ? 'true' : undefined}
      >
        主题与颜色
      </Link>
      <Link
        href="/guide/design-standards"
        className="leaf-m-quickbar__item"
        data-active={activeGuidePath?.startsWith('/guide/design-standards') ? 'true' : undefined}
      >
        设计规范
      </Link>
      <Link
        href="/guide/ai"
        className="leaf-m-quickbar__item"
        data-active={activeGuidePath?.startsWith('/guide/ai') ? 'true' : undefined}
      >
        AI 与 Skills
      </Link>
      {MOBILE_COMPONENTS.map((item) => (
        <Link
          key={item.id}
          href={item.path}
          className="leaf-m-quickbar__item"
          data-active={item.id === activeId ? 'true' : undefined}
        >
          {item.title}
        </Link>
      ))}
    </nav>
  );
}

export function Layout(props: LayoutProps) {
  useHead({
    meta: [
      {
        name: 'viewport',
        content: 'width=device-width, initial-scale=1, viewport-fit=cover',
      },
    ],
  });

  const { pathname } = useLocation();
  const { page } = usePage();
  const [isMobileViewport, setIsMobileViewport] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    const media = window.matchMedia(MOBILE_VIEWPORT_QUERY);
    const syncViewport = () => setIsMobileViewport(media.matches);
    syncViewport();

    if (typeof media.addEventListener === 'function') {
      media.addEventListener('change', syncViewport);
      return () => media.removeEventListener('change', syncViewport);
    }
    media.addListener(syncViewport);
    return () => media.removeListener(syncViewport);
  }, []);

  const cleanPath = removeBase(pathname);
  const matched = matchMobileComponent(cleanPath);
  const matchedTemplate = !matched ? matchMobileTemplate(cleanPath) : undefined;
  const isIntro =
    !matched && !matchedTemplate && isMobileIntroPath(cleanPath) && page.pageType !== '404';
  const isGuide =
    !matched &&
    !matchedTemplate &&
    !isIntro &&
    isMobileGuidePath(cleanPath) &&
    page.pageType !== '404';
  const showMobileStage = Boolean(matched || matchedTemplate || isIntro || isGuide);
  const ActiveScene = matched?.Component;
  const ActiveTemplateScene = matchedTemplate?.Component;

  // 手机小屏访问组件、模板或首页时全屏渲染演示，指南页保持常规文章阅读
  if (isMobileViewport && showMobileStage && !isGuide) {
    if (matched && ActiveScene) {
      return (
        <MobileStandaloneShell
          sceneTitle={matched.sceneTitle}
          backHref="/"
          flushTop={matched.flushTop}
        >
          <ActiveScene />
        </MobileStandaloneShell>
      );
    }

    if (matchedTemplate && ActiveTemplateScene) {
      return (
        <MobileStandaloneShell
          sceneTitle={matchedTemplate.sceneTitle}
          hideNavbar
          flushTop
          hideFloatTheme
        >
          <ActiveTemplateScene />
        </MobileStandaloneShell>
      );
    }

    return (
      <MobileStandaloneShell sceneTitle="Leaf UI Mobile" hideNavbar>
        <MobileCatalogScene />
      </MobileStandaloneShell>
    );
  }

  const shellClassName = [
    'leaf-m-shell',
    showMobileStage ? 'leaf-m-shell--component' : '',
    isGuide ? 'leaf-m-shell--guide' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={shellClassName}>
      <RspressLayout
        {...props}
        beforeDocContent={
          showMobileStage ? (
            <>
              <ComponentQuickBar
                activeId={matched?.id}
                activeTemplateId={matchedTemplate?.id}
                activeGuidePath={isGuide ? cleanPath : undefined}
              />
              {props.beforeDocContent}
            </>
          ) : (
            props.beforeDocContent
          )
        }
        afterDocContent={
          matched && ActiveScene ? (
            <>
              {props.afterDocContent}
              <aside className="leaf-m-doc-stage rp-not-doc" aria-label="组件交互预览">
                <DevicePreview
                  sceneTitle={matched.sceneTitle}
                  backHref="/"
                  flushTop={matched.flushTop}
                >
                  <ActiveScene />
                </DevicePreview>
              </aside>
            </>
          ) : matchedTemplate && ActiveTemplateScene ? (
            <>
              {props.afterDocContent}
              <aside className="leaf-m-doc-stage rp-not-doc" aria-label="页面模板交互预览">
                <DevicePreview sceneTitle={matchedTemplate.sceneTitle} hideNavbar flushTop>
                  <ActiveTemplateScene />
                </DevicePreview>
              </aside>
            </>
          ) : isIntro || isGuide ? (
            <>
              {props.afterDocContent}
              <aside className="leaf-m-doc-stage rp-not-doc" aria-label="全部组件总览">
                <DevicePreview sceneTitle="Leaf UI Mobile" hideNavbar>
                  <MobileCatalogScene />
                </DevicePreview>
              </aside>
            </>
          ) : (
            props.afterDocContent
          )
        }
      />
    </div>
  );
}
