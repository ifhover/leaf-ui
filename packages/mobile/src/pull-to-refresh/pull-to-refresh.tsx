import { ArrowDown, ArrowUp, Check, Loader2 } from 'lucide-react';
import {
  type CSSProperties,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PullToRefreshProps, PullToRefreshStatus } from './pull-to-refresh-types';

const POINTER_ACTIVATE_PX = 6;
const TOUCH_ACTIVATE_PX = 6;

function findNearestScrollTop(element: HTMLElement | null): number {
  let cursor = element;
  while (cursor && cursor !== document.body && cursor !== document.documentElement) {
    const style =
      typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(cursor)
        : null;
    if (
      style &&
      (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflowY === 'overlay')
    ) {
      return cursor.scrollTop;
    }
    cursor = cursor.parentElement;
  }
  if (typeof window !== 'undefined') {
    return window.scrollY || document.documentElement.scrollTop || document.body.scrollTop || 0;
  }
  return 0;
}

function applyRubberDistance(rawDelta: number, threshold: number, headHeight: number): number {
  const maxPull = Math.max(threshold + 28, headHeight * 2.4);
  const damped =
    rawDelta <= threshold ? rawDelta * 0.85 : threshold * 0.85 + (rawDelta - threshold) * 0.36;
  return Math.max(0, Math.min(maxPull, damped));
}

/**
 * 移动端下拉刷新容器（PullToRefresh）。
 * 使用原生非被动 touch 监听防止浏览器原生下拉与滚动抢占手势，同时保留桌面鼠标 Pointer 拖拽支持。
 */
export function PullToRefresh({
  onRefresh,
  disabled = false,
  threshold = 56,
  headHeight = 48,
  completeDelay = 450,
  pullingText = '下拉即可刷新',
  canReleaseText = '释放立即刷新',
  refreshingText = '正在刷新...',
  completeText = '刷新成功',
  renderText,
  className,
  style,
  children,
}: PullToRefreshProps) {
  const [status, setStatus] = useState<PullToRefreshStatus>('normal');
  const [pullDistance, setPullDistance] = useState(0);
  const [dragging, setDragging] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const pullDistanceRef = useRef(0);
  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const pointerGestureRef = useRef<{
    active: boolean;
    pullingStarted: boolean;
    pointerId: number;
    startY: number;
  } | null>(null);

  const touchGestureRef = useRef<{
    active: boolean;
    pullingStarted: boolean;
    lockedOut: boolean;
    startX: number;
    startY: number;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (completeTimerRef.current !== null) {
        clearTimeout(completeTimerRef.current);
      }
    };
  }, []);

  const resetToRest = () => {
    setStatus('normal');
    pullDistanceRef.current = 0;
    setPullDistance(0);
  };

  const runRefresh = async () => {
    if (completeTimerRef.current !== null) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }
    setStatus('refreshing');
    pullDistanceRef.current = headHeight;
    setPullDistance(headHeight);

    try {
      await onRefresh?.();
    } catch {
      resetToRest();
      return;
    }

    if (completeDelay <= 0) {
      resetToRest();
      return;
    }

    setStatus('complete');
    completeTimerRef.current = setTimeout(() => {
      completeTimerRef.current = null;
      resetToRest();
    }, completeDelay);
  };

  // 将最新属性与回调存入 ref，保证原生非被动 touch 监听仅挂载一次且随时读取最新状态
  const latestRef = useRef({
    status,
    disabled,
    threshold,
    headHeight,
    runRefresh,
    resetToRest,
  });
  latestRef.current = {
    status,
    disabled,
    threshold,
    headHeight,
    runRefresh,
    resetToRest,
  };

  useEffect(() => {
    const el = rootRef.current;
    if (!el) return;

    const handleTouchStart = (event: TouchEvent) => {
      const { disabled: isDisabled, status: currentStatus } = latestRef.current;
      if (
        isDisabled ||
        currentStatus === 'refreshing' ||
        currentStatus === 'complete' ||
        event.touches?.length !== 1
      ) {
        touchGestureRef.current = null;
        return;
      }

      if (findNearestScrollTop(el) > 1) {
        touchGestureRef.current = null;
        return;
      }

      const touch = event.touches[0];
      if (!touch) return;

      touchGestureRef.current = {
        active: true,
        pullingStarted: false,
        lockedOut: false,
        startX: touch.clientX,
        startY: touch.clientY,
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      const gesture = touchGestureRef.current;
      if (!gesture?.active || gesture.lockedOut) return;

      if (event.touches?.length !== 1) {
        gesture.lockedOut = true;
        return;
      }

      const touch = event.touches[0];
      if (!touch) return;

      const dx = touch.clientX - gesture.startX;
      const dy = touch.clientY - gesture.startY;
      const absX = Math.abs(dx);
      const absY = Math.abs(dy);
      const { threshold: activeThreshold, headHeight: activeHeadHeight } = latestRef.current;

      if (!gesture.pullingStarted) {
        // 浏览器已接管原生滚动（非可取消事件）时立即让出
        if (!event.cancelable) {
          gesture.lockedOut = true;
          gesture.active = false;
          return;
        }

        // 死区内既不锁死也不 preventDefault，避免落指微抖动误杀后续上滑滚动
        if (Math.max(absX, absY) < TOUCH_ACTIVATE_PX) return;

        // 明确向上滚动、横向滑动或容器未在顶部时立即放行给浏览器原生滚动
        if (dy <= 0 || absX >= dy || findNearestScrollTop(el) > 1) {
          gesture.lockedOut = true;
          gesture.active = false;
          return;
        }

        gesture.pullingStarted = true;
        gesture.startY += TOUCH_ACTIVATE_PX;
        setDragging(true);
        event.preventDefault();
      } else if (event.cancelable) {
        event.preventDefault();
      }

      const activeDelta = Math.max(0, touch.clientY - gesture.startY);
      const damped = applyRubberDistance(activeDelta, activeThreshold, activeHeadHeight);
      pullDistanceRef.current = damped;
      setPullDistance(damped);
      setStatus(damped >= activeThreshold ? 'canRelease' : 'pulling');
    };

    const handleTouchEnd = () => {
      const gesture = touchGestureRef.current;
      touchGestureRef.current = null;
      if (!gesture?.pullingStarted) return;

      setDragging(false);
      if (pullDistanceRef.current >= latestRef.current.threshold) {
        void latestRef.current.runRefresh();
      } else {
        latestRef.current.resetToRest();
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });

    return () => {
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
    };
  }, []);

  // 桌面端鼠标/触控笔走 Pointer 通道，真机触控已在上方由原生非被动 Touch 接管
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType === 'touch' ||
      disabled ||
      event.button > 0 ||
      status === 'refreshing' ||
      status === 'complete'
    ) {
      return;
    }
    if (findNearestScrollTop(rootRef.current) > 1) return;

    pointerGestureRef.current = {
      active: true,
      pullingStarted: false,
      pointerId: event.pointerId,
      startY: event.clientY,
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const gesture = pointerGestureRef.current;
    if (!gesture?.active || gesture.pointerId !== event.pointerId) return;

    const deltaY = event.clientY - gesture.startY;
    if (!gesture.pullingStarted) {
      if (Math.abs(deltaY) < POINTER_ACTIVATE_PX) return;
      if (deltaY < 0 || findNearestScrollTop(rootRef.current) > 1) {
        gesture.active = false;
        return;
      }
      gesture.pullingStarted = true;
      gesture.startY += POINTER_ACTIVATE_PX;
      setDragging(true);
      if (typeof rootRef.current?.setPointerCapture === 'function') {
        try {
          rootRef.current.setPointerCapture(event.pointerId);
        } catch {
          // 忽略虚拟指针环境捕获异常
        }
      }
    }

    const activeDelta = Math.max(0, event.clientY - gesture.startY);
    const damped = applyRubberDistance(activeDelta, threshold, headHeight);
    pullDistanceRef.current = damped;
    setPullDistance(damped);
    setStatus(damped >= threshold ? 'canRelease' : 'pulling');
  };

  const handlePointerEnd = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'touch') return;
    const gesture = pointerGestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    const pullingStarted = gesture.pullingStarted;
    pointerGestureRef.current = null;
    setDragging(false);

    if (
      pullingStarted &&
      typeof rootRef.current?.releasePointerCapture === 'function' &&
      typeof rootRef.current?.hasPointerCapture === 'function'
    ) {
      try {
        if (rootRef.current.hasPointerCapture(event.pointerId)) {
          rootRef.current.releasePointerCapture(event.pointerId);
        }
      } catch {
        // 忽略释放捕获异常
      }
    }

    if (!pullingStarted) return;

    if (pullDistanceRef.current >= threshold) {
      void runRefresh();
    } else {
      resetToRest();
    }
  };

  const statusText = (() => {
    if (renderText) return renderText(status);
    if (status === 'pulling') return pullingText;
    if (status === 'canRelease') return canReleaseText;
    if (status === 'refreshing') return refreshingText;
    if (status === 'complete') return completeText;
    return pullingText;
  })();

  const statusIcon = (() => {
    if (status === 'refreshing') {
      return <Loader2 className="leaf-m-pull-to-refresh__spinner" size={16} aria-hidden="true" />;
    }
    if (status === 'complete') {
      return <Check size={16} aria-hidden="true" />;
    }
    if (status === 'canRelease') {
      return <ArrowUp size={16} aria-hidden="true" />;
    }
    if (status === 'pulling') {
      return <ArrowDown size={16} aria-hidden="true" />;
    }
    return null;
  })();

  const trackVars = {
    '--leaf-m-ptr-pull': `${pullDistance.toFixed(1)}px`,
    '--leaf-m-ptr-head': `${headHeight}px`,
  } as CSSProperties;

  const classes = [
    'leaf-m-pull-to-refresh',
    dragging ? 'leaf-m-pull-to-refresh--dragging' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      ref={rootRef}
      className={classes}
      data-status={status}
      data-dragging={dragging ? 'true' : undefined}
      style={{ ...trackVars, ...style }}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div className="leaf-m-pull-to-refresh__track">
        <div className="leaf-m-pull-to-refresh__head" role="status" aria-live="polite">
          {statusIcon}
          {status !== 'normal' ? (
            <span className="leaf-m-pull-to-refresh__text">{statusText}</span>
          ) : null}
        </div>
        <div className="leaf-m-pull-to-refresh__body">{children}</div>
      </div>
    </div>
  );
}
