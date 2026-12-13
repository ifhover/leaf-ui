import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import {
  type CSSProperties,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { claimMobileEscapeEvent, useMobileOverlayLayer } from '../shared/overlay-stack';
import { MobilePortal, useMobilePortal } from '../shared/portal';
import { usePresence } from '../shared/presence';
import { useBodyScrollLock } from '../shared/scroll-lock';
import type { ImagePreviewProps } from './image-preview-types';

const PREVIEW_DURATION = 240;
const SWIPE_ACTIVATE_PX = 6;

function clampIndex(rawIndex: number, total: number): number {
  if (total <= 0) return 0;
  return Math.max(0, Math.min(total - 1, rawIndex));
}

function clampPan(value: number, limit: number): number {
  return Math.max(-limit, Math.min(limit, value));
}

function buildImageEntries(images: readonly string[]): Array<{ src: string; key: string }> {
  const counts = new Map<string, number>();
  return images.map((src) => {
    const seq = (counts.get(src) ?? 0) + 1;
    counts.set(src, seq);
    return { src, key: `${src}#${seq}` };
  });
}

/**
 * 移动端全屏图片预览组件（ImagePreview）。
 * 支持滑动切图、圆点指示器、页码显示、双击平滑放大拖拽局部与轻点关闭，
 * 自动感知 MobilePortalProvider 并在真机演示或视口中全屏适配。
 */
export function ImagePreview({
  open,
  images,
  startPosition = 0,
  index,
  onChange,
  onClose,
  afterClose,
  showIndex = true,
  showIndicators = true,
  closeable = false,
  closeOnClickOverlay = true,
  loop = true,
  maxZoom = 2,
  keyboard = true,
  renderHeader,
  renderFooter,
  getContainer,
  zIndex,
  className,
  style,
}: ImagePreviewProps) {
  const total = images.length;
  const isControlled = index !== undefined;

  const [internalIndex, setInternalIndex] = useState(() => clampIndex(startPosition, total));
  const activeIndex = isControlled ? clampIndex(index, total) : clampIndex(internalIndex, total);

  const [scale, setScale] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLButtonElement | null>(null);
  const dragOffsetXRef = useRef(0);
  const movedRef = useRef(false);
  const lastTapTimeRef = useRef<number | null>(null);
  const tapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const wasOpenRef = useRef(false);

  const gestureRef = useRef<{
    active: boolean;
    dragging: boolean;
    pointerId: number;
    startX: number;
    startY: number;
    startPanX: number;
    startPanY: number;
  } | null>(null);

  const { mounted, state } = usePresence(open, PREVIEW_DURATION, afterClose);
  const { target, contained } = useMobilePortal(getContainer);
  const { zIndex: autoZIndex, isTop } = useMobileOverlayLayer(
    mounted && total > 0,
    open && total > 0,
    'image-preview',
  );

  useBodyScrollLock(mounted, target);

  const clearTapTimer = useCallback(() => {
    if (tapTimerRef.current !== null) {
      clearTimeout(tapTimerRef.current);
      tapTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (open && !wasOpenRef.current) {
      if (!isControlled) {
        setInternalIndex(clampIndex(startPosition, total));
      }
      setScale(1);
      setPan({ x: 0, y: 0 });
      setDragOffsetX(0);
      dragOffsetXRef.current = 0;
      setIsDragging(false);
    }
    if (!open) {
      clearTapTimer();
      gestureRef.current = null;
      movedRef.current = false;
    }
    wasOpenRef.current = open;
  }, [open, isControlled, startPosition, total, clearTapTimer]);

  useEffect(() => clearTapTimer, [clearTapTimer]);

  const requestClose = useCallback(() => {
    clearTapTimer();
    onClose?.({
      index: activeIndex,
      url: images[activeIndex] ?? '',
    });
  }, [activeIndex, images, onClose, clearTapTimer]);

  const switchTo = useCallback(
    (targetIdx: number) => {
      if (total <= 1) return;
      const nextIndex = loop ? ((targetIdx % total) + total) % total : clampIndex(targetIdx, total);
      if (nextIndex === activeIndex) return;

      setScale(1);
      setPan({ x: 0, y: 0 });
      if (!isControlled) {
        setInternalIndex(nextIndex);
      }
      onChange?.(nextIndex);
    },
    [total, loop, activeIndex, isControlled, onChange],
  );

  useEffect(() => {
    if (!open || !keyboard || typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (isTop() && claimMobileEscapeEvent(event)) {
          requestClose();
        }
      } else if (event.key === 'ArrowLeft' && isTop()) {
        switchTo(activeIndex - 1);
      } else if (event.key === 'ArrowRight' && isTop()) {
        switchTo(activeIndex + 1);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, keyboard, requestClose, switchTo, activeIndex, isTop]);

  const toggleZoom = useCallback(() => {
    const resolvedZoom = Math.max(1, maxZoom);
    if (scale > 1 || resolvedZoom <= 1) {
      setScale(1);
      setPan({ x: 0, y: 0 });
      return;
    }
    setScale(resolvedZoom);
  }, [scale, maxZoom]);

  const handlePointerDown = (event: ReactPointerEvent<HTMLButtonElement>) => {
    if (!open || event.button > 0) return;
    const targetEl = event.target as HTMLElement | null;
    const hitControl = targetEl?.closest('button, a');
    if (hitControl && hitControl !== event.currentTarget) return;

    movedRef.current = false;
    gestureRef.current = {
      active: true,
      dragging: false,
      pointerId: event.pointerId,
      startX: event.clientX,
      startY: event.clientY,
      startPanX: pan.x,
      startPanY: pan.y,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    if (!gesture?.active || gesture.pointerId !== event.pointerId) return;

    const dx = event.clientX - gesture.startX;
    const dy = event.clientY - gesture.startY;
    if (!gesture.dragging) {
      if (Math.hypot(dx, dy) < SWIPE_ACTIVATE_PX) return;
      gesture.dragging = true;
      movedRef.current = true;
      setIsDragging(true);
    }

    if (scale > 1) {
      const stageWidth = stageRef.current?.clientWidth || 320;
      const stageHeight = stageRef.current?.clientHeight || 480;
      const maxX = ((scale - 1) * stageWidth) / 2;
      const maxY = ((scale - 1) * stageHeight) / 2;
      setPan({
        x: clampPan(gesture.startPanX + dx, maxX),
        y: clampPan(gesture.startPanY + dy, maxY),
      });
      return;
    }

    if (total <= 1) return;
    const atBoundary =
      !loop && ((activeIndex === 0 && dx > 0) || (activeIndex === total - 1 && dx < 0));
    const offset = atBoundary ? dx * 0.32 : dx;
    dragOffsetXRef.current = offset;
    setDragOffsetX(offset);
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const wasDragging = gesture.dragging;
    gestureRef.current = null;
    setIsDragging(false);

    if (!wasDragging) return;

    const finalOffset = dragOffsetXRef.current;
    dragOffsetXRef.current = 0;
    setDragOffsetX(0);

    if (scale === 1 && total > 1) {
      const stageWidth = stageRef.current?.clientWidth || 320;
      const threshold = Math.max(44, stageWidth * 0.18);
      if (Math.abs(finalOffset) >= threshold) {
        switchTo(finalOffset < 0 ? activeIndex + 1 : activeIndex - 1);
      }
    }
  };

  const handleStageClick = (event: ReactMouseEvent<HTMLButtonElement>) => {
    const targetEl = event.target as HTMLElement | null;
    const hitControl = targetEl?.closest('button, a');
    if (hitControl && hitControl !== event.currentTarget) return;
    if (movedRef.current) {
      movedRef.current = false;
      return;
    }

    const now = Date.now();
    const isDoubleTap = lastTapTimeRef.current !== null && now - lastTapTimeRef.current < 260;

    if (isDoubleTap) {
      clearTapTimer();
      lastTapTimeRef.current = null;
      toggleZoom();
      return;
    }

    lastTapTimeRef.current = now;
    if (!closeOnClickOverlay) return;

    clearTapTimer();
    tapTimerRef.current = setTimeout(() => {
      tapTimerRef.current = null;
      lastTapTimeRef.current = null;
      requestClose();
    }, 240);
  };

  if (!mounted || total === 0) return null;

  const resolvedZIndex = zIndex !== undefined ? zIndex : autoZIndex;
  const rootStyle: CSSProperties | undefined =
    resolvedZIndex !== undefined ? { zIndex: resolvedZIndex } : undefined;
  const imageEntries = buildImageEntries(images);
  const trackStyle: CSSProperties = {
    transform: `translate3d(calc(${-activeIndex * 100}% + ${dragOffsetX.toFixed(1)}px), 0, 0)`,
    transition: isDragging ? 'none' : undefined,
  };
  const classes = ['leaf-m-image-preview-root', className ?? ''].filter(Boolean).join(' ');

  return (
    <MobilePortal target={target}>
      <div
        className={classes}
        style={{ ...rootStyle, ...style }}
        role="dialog"
        aria-modal="true"
        aria-label="图片预览"
        data-contained={contained ? 'true' : undefined}
        data-state={state}
      >
        <div className="leaf-m-image-preview__backdrop" aria-hidden="true" />

        <div className="leaf-m-image-preview__header">
          {renderHeader ? (
            renderHeader({ index: activeIndex, total })
          ) : (
            <>
              <span className="leaf-m-image-preview__header-side" />
              {showIndex ? (
                <span className="leaf-m-image-preview__index">
                  {activeIndex + 1} / {total}
                </span>
              ) : (
                <span />
              )}
              <span className="leaf-m-image-preview__header-side leaf-m-image-preview__header-side--end">
                {closeable ? (
                  <button
                    type="button"
                    className="leaf-m-image-preview__close"
                    aria-label="关闭预览"
                    onClick={requestClose}
                  >
                    <X size={18} strokeWidth={2} aria-hidden="true" />
                  </button>
                ) : null}
              </span>
            </>
          )}
        </div>

        <div className="leaf-m-image-preview__body">
          <button
            ref={stageRef}
            type="button"
            aria-label="预览画布，点击返回或双击缩放"
            className="leaf-m-image-preview__stage"
            data-zoomed={scale > 1 ? 'true' : undefined}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerEnd}
            onPointerCancel={handlePointerEnd}
            onClick={handleStageClick}
          >
            <span className="leaf-m-image-preview__track" style={trackStyle}>
              {imageEntries.map((entry, slideIdx) => {
                const isActive = slideIdx === activeIndex;
                const imgTransform =
                  isActive && (scale > 1 || pan.x !== 0 || pan.y !== 0)
                    ? `translate3d(${pan.x.toFixed(1)}px, ${pan.y.toFixed(1)}px, 0) scale(${scale})`
                    : undefined;

                return (
                  <span
                    key={entry.key}
                    className="leaf-m-image-preview__slide"
                    aria-hidden={!isActive || undefined}
                  >
                    <img
                      src={entry.src}
                      alt={`预览图片 ${slideIdx + 1}`}
                      draggable={false}
                      className="leaf-m-image-preview__img"
                      style={
                        imgTransform
                          ? {
                              transform: imgTransform,
                              transition: isDragging ? 'none' : undefined,
                            }
                          : undefined
                      }
                    />
                  </span>
                );
              })}
            </span>
          </button>

          {total > 1 ? (
            <>
              <button
                type="button"
                className="leaf-m-image-preview__nav leaf-m-image-preview__nav--prev"
                aria-label="上一张"
                disabled={!loop && activeIndex === 0}
                onClick={() => switchTo(activeIndex - 1)}
              >
                <ChevronLeft size={18} strokeWidth={2} aria-hidden="true" />
              </button>
              <button
                type="button"
                className="leaf-m-image-preview__nav leaf-m-image-preview__nav--next"
                aria-label="下一张"
                disabled={!loop && activeIndex === total - 1}
                onClick={() => switchTo(activeIndex + 1)}
              >
                <ChevronRight size={18} strokeWidth={2} aria-hidden="true" />
              </button>
            </>
          ) : null}
        </div>

        <div className="leaf-m-image-preview__footer">
          {renderFooter ? renderFooter({ index: activeIndex, total }) : null}
          {showIndicators && total > 1 ? (
            <div
              className="leaf-m-image-preview__indicators"
              role="tablist"
              aria-label="图片分页指示"
            >
              {imageEntries.map((entry, dotIdx) => {
                const selected = dotIdx === activeIndex;
                return (
                  <button
                    key={entry.key}
                    type="button"
                    role="tab"
                    aria-selected={selected}
                    aria-label={`查看第 ${dotIdx + 1} 张`}
                    className="leaf-m-image-preview__dot"
                    data-active={selected ? 'true' : undefined}
                    onClick={() => switchTo(dotIdx)}
                  />
                );
              })}
            </div>
          ) : null}
        </div>
      </div>
    </MobilePortal>
  );
}
