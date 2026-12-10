import {
  MobileConfirmProvider,
  MobileImagePreviewProvider,
  MobileToastProvider,
} from '@ifhover/leaf-ui-mobile';
import { ThemeContext, useLocation } from '@rspress/core/runtime';
import { Link } from '@rspress/core/theme-original';
import { ChevronLeft, Moon, Sun } from 'lucide-react';
import { type ReactNode, useContext, useEffect, useRef } from 'react';
import './mobile-standalone-shell.scss';

export interface MobileStandaloneShellProps {
  /** 当前展示的组件标题 */
  sceneTitle: string;
  /** 返回组件列表总览链接 */
  backHref?: string;
  /** 是否隐藏顶部标题栏（如全部组件总览页） */
  hideNavbar?: boolean;
  /** 是否消除导航栏与内容区之间的顶部间隙，供吸顶 Tabs 等一体贴合 */
  flushTop?: boolean;
  /** 隐藏顶栏时是否同时隐藏右上角悬浮主题开关（供内置顶栏的页面模板使用） */
  hideFloatTheme?: boolean;
  children?: ReactNode;
}

/**
 * 手机端访问（<= 767px）独立全屏示例容器。
 * 参考 Vant 移动端直接访问体验，隐藏全部文档说明与电脑端外壳，直接铺满屏幕渲染组件示例。
 */
export function MobileStandaloneShell({
  sceneTitle,
  backHref,
  hideNavbar = false,
  flushTop = false,
  hideFloatTheme = false,
  children,
}: MobileStandaloneShellProps) {
  const { theme, setTheme } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const bodyRef = useRef<HTMLElement | null>(null);
  const isDark = theme === 'dark';
  const leafTheme = isDark ? 'dark' : 'light';

  // 路由切换后重置手机端全屏容器及内部子容器的滚动位置到顶部
  useEffect(() => {
    if (!pathname) return;
    if (typeof window !== 'undefined') {
      window.scrollTo(0, 0);
    }
    const body = bodyRef.current;
    if (!body) return;
    body.scrollTop = 0;
    body.scrollLeft = 0;
    for (const node of body.querySelectorAll<HTMLElement>('*')) {
      if (node.scrollTop !== 0) node.scrollTop = 0;
      if (node.scrollLeft !== 0) node.scrollLeft = 0;
    }
  }, [pathname]);

  // 将深浅主题与独立模式标记同步到 html 节点，使挂在 document.body 的全屏浮层与根节点防橡皮筋规则生效
  useEffect(() => {
    const rootEl = document.documentElement;
    rootEl.setAttribute('data-leaf-theme', leafTheme);
    rootEl.setAttribute('data-leaf-standalone', 'true');
    return () => {
      rootEl.removeAttribute('data-leaf-theme');
      rootEl.removeAttribute('data-leaf-standalone');
    };
  }, [leafTheme]);

  const toggleTheme = () => {
    setTheme?.(isDark ? 'light' : 'dark');
  };

  return (
    <div
      className="leaf-m-standalone rp-not-doc"
      data-leaf-theme={leafTheme}
      data-flush-top={flushTop ? 'true' : undefined}
    >
      {!hideNavbar ? (
        <header className="leaf-m-standalone__header">
          {backHref ? (
            <Link href={backHref} className="leaf-m-standalone__back" aria-label="返回组件总览">
              <ChevronLeft size={21} strokeWidth={2} aria-hidden="true" />
            </Link>
          ) : (
            <span className="leaf-m-standalone__slot" aria-hidden="true" />
          )}

          <h1 className="leaf-m-standalone__title">{sceneTitle}</h1>

          <button
            type="button"
            className="leaf-m-standalone__theme-btn"
            aria-label={isDark ? '切换为浅色主题' : '切换为深色主题'}
            onClick={toggleTheme}
          >
            {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
          </button>
        </header>
      ) : !hideFloatTheme ? (
        <button
          type="button"
          className="leaf-m-standalone__float-theme"
          aria-label={isDark ? '切换为浅色主题' : '切换为深色主题'}
          onClick={toggleTheme}
        >
          {isDark ? <Sun size={17} aria-hidden="true" /> : <Moon size={17} aria-hidden="true" />}
        </button>
      ) : null}

      <MobileToastProvider>
        <MobileConfirmProvider>
          <MobileImagePreviewProvider>
            <main
              ref={bodyRef}
              className="leaf-m-standalone__body"
              data-catalog={hideNavbar ? 'true' : undefined}
            >
              {children}
            </main>
          </MobileImagePreviewProvider>
        </MobileConfirmProvider>
      </MobileToastProvider>
    </div>
  );
}
