import { Check, Loader2, X } from 'lucide-react';
import type { CSSProperties, ReactNode } from 'react';
import { useMobileOverlayLayer } from '../shared/overlay-stack';
import { MobilePortal, useMobilePortal } from '../shared/portal';
import { usePresence } from '../shared/presence';
import type { ToastProps } from './toast-types';

const TOAST_DURATION = 200;

function renderToastIcon(icon: ToastProps['icon']): ReactNode {
  if (icon === undefined || icon === null || icon === false) return null;
  if (icon === 'success') {
    return <Check size={24} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (icon === 'fail') {
    return <X size={24} strokeWidth={2.2} aria-hidden="true" />;
  }
  if (icon === 'loading') {
    return <Loader2 className="leaf-m-toast__spinner" size={24} aria-hidden="true" />;
  }
  return icon;
}

/**
 * 移动端轻提示组件（Toast）。
 * 采用轻量毛玻璃质感居中/上下悬浮胶囊，自动适配全屏与模拟器容器定位。
 */
export function Toast({
  open,
  content,
  icon,
  position = 'center',
  forbidClick = false,
  afterClose,
  getContainer,
  zIndex,
  className,
  style,
}: ToastProps) {
  const { mounted, state } = usePresence(open, TOAST_DURATION, afterClose);
  const { target, contained } = useMobilePortal(getContainer);
  const { zIndex: autoZIndex } = useMobileOverlayLayer(mounted, open, 'toast');

  if (!mounted) {
    return null;
  }

  const resolvedZIndex = zIndex !== undefined ? zIndex : autoZIndex;
  const rootStyle: CSSProperties | undefined =
    resolvedZIndex !== undefined ? { zIndex: resolvedZIndex } : undefined;

  const iconNode = renderToastIcon(icon);
  const hasIcon = iconNode !== null;
  const classes = [
    'leaf-m-toast__card',
    hasIcon ? 'leaf-m-toast__card--with-icon' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <MobilePortal target={target}>
      <div
        className="leaf-m-toast-root"
        style={rootStyle}
        data-contained={contained ? 'true' : undefined}
        data-forbid-click={forbidClick ? 'true' : undefined}
        data-position={position}
        data-state={state}
        role="status"
        aria-live="polite"
      >
        <div className={classes} style={style}>
          {hasIcon ? <div className="leaf-m-toast__icon">{iconNode}</div> : null}
          {content !== undefined && content !== null && content !== '' ? (
            <div className="leaf-m-toast__text">{content}</div>
          ) : null}
        </div>
      </div>
    </MobilePortal>
  );
}
