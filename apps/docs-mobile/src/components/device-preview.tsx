import {
  MobileConfirmProvider,
  MobileImagePreviewProvider,
  MobilePortalProvider,
  MobileToastProvider,
} from '@ifhover/leaf-ui-mobile';
import { ThemeContext, useLocation } from '@rspress/core/runtime';
import { Link } from '@rspress/core/theme-original';
import { ChevronLeft, Moon, Sun } from 'lucide-react';
import { type CSSProperties, type ReactNode, useContext, useEffect, useRef, useState } from 'react';
import './device-preview.scss';

interface AccentPreset {
  name: string;
  primary: string;
  hover: string;
  active: string;
  lightSoft: string;
  darkSoft: string;
}

const DEFAULT_PRESET: AccentPreset = {
  name: '晴空蓝',
  primary: '#007aff',
  hover: '#2997ff',
  active: '#006ee6',
  lightSoft: '#e6f2ff',
  darkSoft: '#001c3a',
};

const ACCENT_PRESETS: AccentPreset[] = [
  DEFAULT_PRESET,
  {
    name: '极简黑',
    primary: '#181818',
    hover: '#333333',
    active: '#000000',
    lightSoft: '#ececec',
    darkSoft: '#2b2b2b',
  },
  {
    name: '森绿',
    primary: '#1e964f',
    hover: '#27ae5f',
    active: '#16793e',
    lightSoft: '#e7f6ed',
    darkSoft: '#0a2615',
  },
  {
    name: '活力橙',
    primary: '#ff6900',
    hover: '#ff8533',
    active: '#e05b00',
    lightSoft: '#fff0e5',
    darkSoft: '#331600',
  },
];

export interface DevicePreviewProps {
  /** 仿真器顶部组件名称标题 */
  sceneTitle: string;
  /** 返回全部组件总览链接（传入时在真机导航栏左侧显示返回按钮） */
  backHref?: string;
  /** 是否隐藏内部导航栏标题行（如全部组件总览页） */
  hideNavbar?: boolean;
  /** 是否消除导航栏与内容区之间的顶部间隙，供吸顶 Tabs 等一体贴合 */
  flushTop?: boolean;
  children?: ReactNode;
}

/**
 * 极简建筑感移动端真机仿真舞台。
 * 随全站浅/深主题自动同步，也支持在舞台上方工具栏单独切换外观和主色调。
 */
export function DevicePreview({
  sceneTitle,
  backHref,
  hideNavbar = false,
  flushTop = false,
  children,
}: DevicePreviewProps) {
  const { theme: siteTheme } = useContext(ThemeContext);
  const { pathname } = useLocation();
  const [deviceTheme, setDeviceTheme] = useState<'light' | 'dark'>(
    siteTheme === 'dark' ? 'dark' : 'light',
  );
  const [accentIndex, setAccentIndex] = useState(0);
  const [portalContainer, setPortalContainer] = useState<HTMLDivElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setDeviceTheme(siteTheme === 'dark' ? 'dark' : 'light');
  }, [siteTheme]);

  // 路由切换后重置仿真屏幕视口及内部子容器的滚动位置到顶部
  useEffect(() => {
    if (!pathname) return;
    const viewport = viewportRef.current;
    if (!viewport) return;
    viewport.scrollTop = 0;
    viewport.scrollLeft = 0;
    for (const node of viewport.querySelectorAll<HTMLElement>('*')) {
      if (node.scrollTop !== 0) node.scrollTop = 0;
      if (node.scrollLeft !== 0) node.scrollLeft = 0;
    }
  }, [pathname]);

  const preset = ACCENT_PRESETS[accentIndex] ?? DEFAULT_PRESET;
  const isDark = deviceTheme === 'dark';
  const effectivePrimary = isDark && preset.primary === '#181818' ? '#f5f5f5' : preset.primary;
  const effectiveOnPrimary = isDark && preset.primary === '#181818' ? '#111111' : '#ffffff';

  const themeVars = {
    '--leaf-color-primary': effectivePrimary,
    '--leaf-color-primary-hover': preset.hover,
    '--leaf-color-primary-active': preset.active,
    '--leaf-color-primary-soft': isDark ? preset.darkSoft : preset.lightSoft,
    '--leaf-color-on-primary': effectiveOnPrimary,
  } as CSSProperties;

  return (
    <div className="leaf-m-device rp-not-doc">
      <div className="leaf-m-device__toolbar">
        <fieldset className="leaf-m-device__segmented" aria-label="设备外观">
          <button
            type="button"
            aria-pressed={!isDark}
            aria-label="浅色设备外观"
            className="leaf-m-device__seg-btn"
            data-active={!isDark ? 'true' : undefined}
            onClick={() => setDeviceTheme('light')}
          >
            <Sun size={13} aria-hidden="true" />
            <span>浅色</span>
          </button>
          <button
            type="button"
            aria-pressed={isDark}
            aria-label="深色设备外观"
            className="leaf-m-device__seg-btn"
            data-active={isDark ? 'true' : undefined}
            onClick={() => setDeviceTheme('dark')}
          >
            <Moon size={13} aria-hidden="true" />
            <span>深色</span>
          </button>
        </fieldset>

        <fieldset className="leaf-m-device__swatches" aria-label="设备主色调">
          {ACCENT_PRESETS.map((item, idx) => {
            const swatchBg =
              siteTheme === 'dark' && item.primary === '#181818' ? '#e4e4e7' : item.primary;
            return (
              <button
                key={item.name}
                type="button"
                title={item.name}
                aria-label={`切换主色：${item.name}`}
                aria-pressed={idx === accentIndex}
                className="leaf-m-device__swatch"
                data-active={idx === accentIndex ? 'true' : undefined}
                style={{ backgroundColor: swatchBg }}
                onClick={() => setAccentIndex(idx)}
              />
            );
          })}
        </fieldset>
      </div>

      <div className="leaf-m-device__frame">
        <div className="leaf-m-device__screen" data-leaf-theme={deviceTheme} style={themeVars}>
          <div
            className="leaf-m-device__top"
            data-compact={hideNavbar && !flushTop ? 'true' : undefined}
          >
            <div className="leaf-m-device__statusbar" aria-hidden="true">
              <span className="leaf-m-device__time">9:41</span>
              <span className="leaf-m-device__speaker" />
              <span className="leaf-m-device__signals">
                <span className="leaf-m-device__signal-bars">
                  <i />
                  <i />
                  <i />
                  <i />
                </span>
                <span className="leaf-m-device__battery">
                  <i />
                </span>
              </span>
            </div>

            {!hideNavbar ? (
              <header className="leaf-m-device__navbar">
                {backHref ? (
                  <Link href={backHref} className="leaf-m-device__back" aria-label="返回组件总览">
                    <ChevronLeft size={19} strokeWidth={2} aria-hidden="true" />
                  </Link>
                ) : null}
                <span className="leaf-m-device__navbar-title">{sceneTitle}</span>
              </header>
            ) : null}
          </div>

          <MobilePortalProvider container={portalContainer}>
            <MobileToastProvider>
              <MobileConfirmProvider>
                <MobileImagePreviewProvider>
                  <div
                    ref={viewportRef}
                    className="leaf-m-device__viewport"
                    data-flush-top={flushTop ? 'true' : undefined}
                  >
                    {children}
                  </div>
                </MobileImagePreviewProvider>
              </MobileConfirmProvider>
            </MobileToastProvider>
          </MobilePortalProvider>

          <div className="leaf-m-device__portal" ref={setPortalContainer} />

          <div className="leaf-m-device__home-indicator" aria-hidden="true">
            <span className="leaf-m-device__home-pill" />
          </div>
        </div>
      </div>
    </div>
  );
}
