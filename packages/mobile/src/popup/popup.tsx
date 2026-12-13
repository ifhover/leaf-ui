import { X } from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import { Backdrop, type BackdropVariant } from '../shared/backdrop';
import { claimMobileEscapeEvent, useMobileOverlayLayer } from '../shared/overlay-stack';
import { MobilePortal, useMobilePortal } from '../shared/portal';
import { usePresence } from '../shared/presence';
import { useBodyScrollLock } from '../shared/scroll-lock';

export type PopupPosition = 'bottom' | 'top' | 'left' | 'right' | 'center';

export interface PopupProps {
  /** 是否显示浮层 */
  open: boolean;
  /** 请求关闭回调 */
  onClose?: () => void;
  /** 关闭动画完全结束并卸载后触发 */
  afterClose?: () => void;
  /** 弹出方向 */
  position?: PopupPosition;
  /** 是否以全屏浮层模式展示（100vw × 100dvh，取消圆角并自动适配安全区） */
  fullScreen?: boolean;
  /** 结构化头部标题 */
  title?: ReactNode;
  /** 结构化头部副标题 */
  subtitle?: ReactNode;
  /** 自定义头部区域（传入时替换默认 title/subtitle 头部） */
  header?: ReactNode;
  /** 底部固定操作区域 */
  footer?: ReactNode;
  /** 结构化头部底部是否显示细分割线，默认 false */
  headerBordered?: boolean;
  /** 是否显示右上角悬浮关闭图标 */
  closable?: boolean;
  /** 底部浮层是否支持向下滑动关闭，默认 false */
  swipeToClose?: boolean;
  /** 是否开启圆角 */
  round?: boolean;
  /** 是否适配移动端安全区 */
  safeArea?: boolean;
  /** 是否显示遮罩层 */
  mask?: boolean;
  /** 遮罩模糊样式：gradient 为渐进高斯模糊，uniform 为均匀模糊，none 为纯半透明 */
  maskBlur?: BackdropVariant;
  /** 点击遮罩是否允许关闭 */
  maskClosable?: boolean;
  /** 按下 Escape 键是否允许关闭 */
  keyboard?: boolean;
  /** 弹出时是否锁定背景滚动 */
  lockScroll?: boolean;
  /** 关闭后是否销毁内部 DOM */
  destroyOnClose?: boolean;
  /** 自定义挂载节点 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  /** 面板附加类名 */
  className?: string;
  /** 面板附加内联样式 */
  style?: CSSProperties;
  children?: ReactNode;
}

const POPUP_DURATION = 320;
const SWIPE_THRESHOLD_PX = 80;
const SWIPE_VELOCITY_THRESHOLD = 0.45;
const SWIPE_ACTIVATE_DISTANCE = 6;

/**
 * 移动端纯净多向浮层容器。
 * 无内置标题与默认内边距，默认搭配渐进式高斯模糊渐变遮罩。
 */
export function Popup({
  open,
  onClose,
  afterClose,
  position = 'bottom',
  fullScreen = false,
  title,
  subtitle,
  header,
  footer,
  headerBordered = false,
  closable = false,
  swipeToClose = false,
  round = true,
  safeArea = true,
  mask = true,
  maskBlur = 'gradient',
  maskClosable = true,
  keyboard = true,
  lockScroll = true,
  destroyOnClose = true,
  getContainer,
  zIndex,
  className,
  style,
  children,
}: PopupProps) {
  const { mounted, state } = usePresence(open, POPUP_DURATION, afterClose);
  const { target, contained } = useMobilePortal(getContainer);
  const { zIndex: autoZIndex, isTop } = useMobileOverlayLayer(mounted, open, 'popup');

  const canSwipeClose = swipeToClose && position === 'bottom' && !fullScreen;

  useBodyScrollLock(lockScroll && mounted, target);

  const [dragOffset, setDragOffset] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const panelRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);
  const gestureRef = useRef<{
    active: boolean;
    dragging: boolean;
    pointerId: number;
    startY: number;
    startTime: number;
  } | null>(null);

  // 打开时刷新首帧 enter 样式快照确保过渡稳定播放；关闭时清理拖拽偏移
  useEffect(() => {
    if (open) {
      void panelRef.current?.offsetHeight;
      return;
    }
    setDragOffset(0);
    setIsDragging(false);
    gestureRef.current = null;
  }, [open]);

  // 键盘 Escape 关闭（仅最顶层活跃弹层响应）
  useEffect(() => {
    if (!open || !keyboard || typeof window === 'undefined') return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTop() && claimMobileEscapeEvent(event)) {
        onClose?.();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [open, keyboard, onClose, isTop]);

  const isScrolled = () =>
    (panelRef.current?.scrollTop ?? 0) > 0 || (bodyRef.current?.scrollTop ?? 0) > 0;

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (!canSwipeClose || !open || event.button > 0) return;
    const targetEl = event.target as HTMLElement | null;
    if (targetEl?.closest('button, input, textarea, select, a, [data-no-swipe="true"]')) {
      return;
    }
    if (isScrolled()) {
      return;
    }

    gestureRef.current = {
      active: true,
      dragging: false,
      pointerId: event.pointerId,
      startY: event.clientY,
      startTime: Date.now(),
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture?.active || gesture.pointerId !== event.pointerId) return;

    const deltaY = event.clientY - gesture.startY;
    if (!gesture.dragging) {
      if (deltaY < SWIPE_ACTIVATE_DISTANCE) {
        if (deltaY < -SWIPE_ACTIVATE_DISTANCE) {
          gesture.active = false;
        }
        return;
      }
      const panelEl = panelRef.current;
      if (isScrolled()) {
        gesture.active = false;
        return;
      }
      gesture.dragging = true;
      setIsDragging(true);
      if (panelEl && typeof panelEl.setPointerCapture === 'function') {
        try {
          panelEl.setPointerCapture(event.pointerId);
        } catch {
          // 忽略虚拟设备指针捕获异常
        }
      }
    }

    setDragOffset(Math.max(0, deltaY));
  };

  const finishSwipe = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const panelEl = panelRef.current;
    if (
      gesture.dragging &&
      panelEl &&
      typeof panelEl.releasePointerCapture === 'function' &&
      typeof panelEl.hasPointerCapture === 'function'
    ) {
      try {
        if (panelEl.hasPointerCapture(event.pointerId)) {
          panelEl.releasePointerCapture(event.pointerId);
        }
      } catch {
        // 忽略释放异常
      }
    }

    const deltaY = Math.max(0, event.clientY - gesture.startY);
    const elapsed = Math.max(1, Date.now() - gesture.startTime);
    const velocity = deltaY / elapsed;
    const wasDragging = gesture.dragging;

    gestureRef.current = null;
    setIsDragging(false);

    if (
      wasDragging &&
      (deltaY >= SWIPE_THRESHOLD_PX || (velocity >= SWIPE_VELOCITY_THRESHOLD && deltaY > 28))
    ) {
      setDragOffset(0);
      onClose?.();
      return;
    }

    setDragOffset(0);
  };

  if (!mounted && destroyOnClose) {
    return null;
  }

  const resolvedZIndex = zIndex !== undefined ? zIndex : autoZIndex;
  const rootStyle: CSSProperties | undefined =
    resolvedZIndex !== undefined ? { zIndex: resolvedZIndex } : undefined;
  const dragProgress = isDragging ? Math.max(0, 1 - dragOffset / 260) : undefined;

  const hasHeader = header !== undefined || title !== undefined || subtitle !== undefined;
  const hasFooter = footer !== undefined;
  const isStructured = hasHeader || hasFooter;

  const panelStyle: CSSProperties = {
    ...style,
    ...(isDragging
      ? {
          transform: `translate3d(0, ${dragOffset}px, 0)`,
          transition: 'none',
        }
      : undefined),
  };

  const panelClasses = ['leaf-m-popup__panel', className].filter(Boolean).join(' ');

  return (
    <MobilePortal target={target}>
      <div
        className="leaf-m-popup-root"
        style={rootStyle}
        data-position={position}
        data-full-screen={fullScreen ? 'true' : undefined}
        data-contained={contained ? 'true' : undefined}
        data-state={state}
        data-hidden={!mounted ? 'true' : undefined}
        hidden={!mounted}
        aria-hidden={!mounted ? 'true' : undefined}
      >
        {mask ? (
          <Backdrop
            direction={position}
            variant={maskBlur}
            state={state}
            contained={contained}
            progress={dragProgress}
            onClick={maskClosable ? onClose : undefined}
          />
        ) : null}

        <div
          ref={panelRef}
          role="dialog"
          aria-modal={mounted ? 'true' : undefined}
          tabIndex={-1}
          className={panelClasses}
          style={panelStyle}
          data-position={position}
          data-full-screen={fullScreen ? 'true' : undefined}
          data-structured={isStructured ? 'true' : undefined}
          data-state={state}
          data-round={round && !fullScreen ? 'true' : undefined}
          data-safe-area={safeArea ? 'true' : undefined}
          data-dragging={isDragging ? 'true' : undefined}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={finishSwipe}
          onPointerCancel={finishSwipe}
        >
          {closable ? (
            <button
              type="button"
              className="leaf-m-popup__close"
              aria-label="关闭"
              onClick={onClose}
            >
              <X size={18} strokeWidth={2} aria-hidden="true" />
            </button>
          ) : null}

          {isStructured ? (
            <>
              {hasHeader ? (
                <div
                  className="leaf-m-popup__header"
                  data-bordered={headerBordered ? 'true' : undefined}
                  data-closable={closable ? 'true' : undefined}
                >
                  {header !== undefined ? (
                    header
                  ) : (
                    <div className="leaf-m-popup__heading">
                      {title !== undefined ? (
                        <div className="leaf-m-popup__title">{title}</div>
                      ) : null}
                      {subtitle !== undefined ? (
                        <div className="leaf-m-popup__subtitle">{subtitle}</div>
                      ) : null}
                    </div>
                  )}
                </div>
              ) : null}

              <div ref={bodyRef} className="leaf-m-popup__body">
                {children}
              </div>

              {hasFooter ? <div className="leaf-m-popup__footer">{footer}</div> : null}
            </>
          ) : (
            children
          )}
        </div>
      </div>
    </MobilePortal>
  );
}
