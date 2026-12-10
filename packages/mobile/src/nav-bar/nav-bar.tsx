import { ChevronLeft } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { NavBarProps } from './nav-bar-types';

function clamp01(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/**
 * 移动端顶部导航栏（NavBar）。
 * 支持居中标题、返回按钮与左右扩展插槽定制；未传 title 时左侧内容可自然延展展示复合用户信息。
 */
export function NavBar({
  title,
  showBack,
  backIcon,
  backText,
  onBack,
  backAriaLabel = '返回',
  left,
  right,
  bordered = false,
  transparent = false,
  backgroundOpacity,
  titleOpacity,
  fixed = false,
  placeholder = false,
  safeAreaInsetTop = false,
  height = 48,
  zIndex,
  className,
  style,
}: NavBarProps) {
  const hasBack = showBack ?? Boolean(onBack);
  const hasTitle = title !== undefined && title !== null && title !== false;
  const hasLeftContent = hasBack || (left !== undefined && left !== null && left !== false);

  const isScrollLinked = backgroundOpacity !== undefined;
  const resolvedBgOpacity = isScrollLinked ? clamp01(backgroundOpacity) : transparent ? 0 : 1;
  const isLightForeground = isScrollLinked ? resolvedBgOpacity < 0.55 : transparent;
  const resolvedTitleOpacity = titleOpacity !== undefined ? clamp01(titleOpacity) : undefined;

  const rootClasses = [
    'leaf-m-nav-bar',
    fixed ? 'leaf-m-nav-bar--fixed' : '',
    bordered ? 'leaf-m-nav-bar--bordered' : '',
    isLightForeground ? 'leaf-m-nav-bar--transparent' : '',
    safeAreaInsetTop ? 'leaf-m-nav-bar--safe-top' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const rootStyle: CSSProperties = {
    '--leaf-m-nav-bar-bg-opacity': String(Number(resolvedBgOpacity.toFixed(3))),
    ...(resolvedTitleOpacity !== undefined
      ? ({
          '--leaf-m-nav-bar-title-opacity': String(Number(resolvedTitleOpacity.toFixed(3))),
        } as CSSProperties)
      : undefined),
    ...(height !== 48
      ? ({ '--leaf-m-nav-bar-height': `${height}px` } as CSSProperties)
      : undefined),
    ...(zIndex !== undefined ? { zIndex } : undefined),
    ...style,
  } as CSSProperties;

  const navContent = (
    <header
      className={rootClasses}
      style={rootStyle}
      data-has-title={hasTitle ? 'true' : undefined}
      data-fixed={fixed ? 'true' : undefined}
      data-bordered={bordered ? 'true' : undefined}
      data-transparent={isLightForeground ? 'true' : undefined}
      data-scroll-linked={isScrollLinked ? 'true' : undefined}
    >
      <div className="leaf-m-nav-bar__inner">
        {hasLeftContent ? (
          <div className="leaf-m-nav-bar__left" data-stretch={!hasTitle ? 'true' : undefined}>
            {hasBack ? (
              <button
                type="button"
                className="leaf-m-nav-bar__back"
                aria-label={backAriaLabel}
                onClick={onBack}
              >
                <span className="leaf-m-nav-bar__back-icon" aria-hidden="true">
                  {backIcon !== undefined ? backIcon : <ChevronLeft size={21} strokeWidth={2} />}
                </span>
                {backText !== undefined && backText !== null ? (
                  <span className="leaf-m-nav-bar__back-text">{backText}</span>
                ) : null}
              </button>
            ) : null}

            {left !== undefined && left !== null && left !== false ? (
              <div className="leaf-m-nav-bar__left-slot">{left}</div>
            ) : null}
          </div>
        ) : (
          <div className="leaf-m-nav-bar__spacer" aria-hidden="true" />
        )}

        {hasTitle ? (
          <div
            className="leaf-m-nav-bar__title"
            aria-hidden={resolvedTitleOpacity === 0 ? true : undefined}
          >
            {title}
          </div>
        ) : null}

        {right !== undefined && right !== null && right !== false ? (
          <div className="leaf-m-nav-bar__right">{right}</div>
        ) : (
          <div className="leaf-m-nav-bar__spacer" aria-hidden="true" />
        )}
      </div>
    </header>
  );

  if (fixed && placeholder) {
    return (
      <div
        className="leaf-m-nav-bar__placeholder"
        style={{
          height: safeAreaInsetTop
            ? `calc(${height}px + var(--leaf-m-safe-area-top, env(safe-area-inset-top, 0px)))`
            : height,
        }}
      >
        {navContent}
      </div>
    );
  }

  return navContent;
}
