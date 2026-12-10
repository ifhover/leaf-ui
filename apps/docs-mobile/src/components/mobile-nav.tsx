import type { NavItemWithLink } from '@rspress/core';
import {
  matchNavbar,
  removeBase,
  ThemeContext,
  useLocation,
  useNav,
  withBase,
} from '@rspress/core/runtime';
import { IconGithub, Link, type NavProps } from '@rspress/core/theme-original';
import { ArrowUpRight, Moon, Sun } from 'lucide-react';
import { useContext } from 'react';
import './mobile-nav.scss';

/**
 * 极简顶部导航栏。
 * 左侧为品牌词标（回到介绍与组件总览），右侧展示「组件」与「模板」两个核心菜单项以及外观切换、GitHub 入口。
 */
export function MobileNav(_props: NavProps) {
  const navItems = useNav().filter((item): item is NavItemWithLink => 'link' in item);
  const { pathname } = useLocation();
  const cleanPathname = removeBase(pathname);
  const { theme, setTheme } = useContext(ThemeContext);

  const isDark = theme === 'dark';

  return (
    <header className="rp-nav leaf-m-nav rp-not-doc">
      <div className="leaf-m-nav__inner">
        <Link href="/" className="leaf-m-nav__brand" aria-label="Leaf UI Mobile 介绍">
          <img src={withBase('/leaf.svg')} width={24} height={24} alt="" data-no-zoom />
          <span className="leaf-m-nav__wordmark">Leaf UI</span>
          <span className="leaf-m-nav__submark">Mobile</span>
        </Link>

        <div className="leaf-m-nav__right">
          <nav className="leaf-m-nav__links" aria-label="主导航">
            {navItems.map((item) => {
              const active = matchNavbar(item, cleanPathname);
              return (
                <Link
                  key={item.link}
                  href={item.link}
                  className="leaf-m-nav__link"
                  aria-current={active ? 'page' : undefined}
                >
                  {item.text}
                </Link>
              );
            })}
            <a
              href={__LEAF_PC_DOCS_URL__}
              target="_blank"
              rel="noopener noreferrer"
              className="leaf-m-nav__link leaf-m-nav__link--external"
            >
              <span>桌面端</span>
              <ArrowUpRight size={13} aria-hidden="true" />
            </a>
          </nav>

          <span className="leaf-m-nav__divider" aria-hidden="true" />

          <div className="leaf-m-nav__actions">
            <button
              type="button"
              className="leaf-m-nav__icon-btn"
              aria-label={isDark ? '切换为浅色主题' : '切换为深色主题'}
              onClick={() => setTheme?.(isDark ? 'light' : 'dark')}
            >
              {isDark ? (
                <Sun size={16} aria-hidden="true" />
              ) : (
                <Moon size={16} aria-hidden="true" />
              )}
            </button>

            <a
              href="https://github.com/ifhover/leaf-ui"
              target="_blank"
              rel="noreferrer"
              className="leaf-m-nav__icon-btn"
              aria-label="GitHub 仓库"
            >
              <IconGithub />
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
