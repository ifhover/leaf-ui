import { ArrowDown, CircleCheck, Loader2 } from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  type PointerEvent as ReactPointerEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PullToRefreshProps, PullToRefreshStatus } from './pull-to-refresh-types';

const POINTER_ACTIVATE_PX = 6;
const TOUCH_ACTIVATE_PX = 6;
const DAMPING_FACTOR = 0.72;
const SETTLE_DURATION_MS = 480;
const CONTENT_TRANSITION_MS = 240;
const CLICK_SUPPRESS_MS = 500;
const CLICK_SUPPRESS_THRESHOLD_PX = 4;

type PhaseGroup = 'normal' | 'pull' | 'refreshing' | 'complete';

interface ExitingPhaseSnapshot {
  id: number;
  status: Exclude<PullToRefreshStatus, 'normal'>;
  text: ReactNode;
}

interface ExitingTextSnapshot {
  id: number;
  text: ReactNode;
}

function getPhaseGroup(status: PullToRefreshStatus): PhaseGroup {
  if (status === 'pulling' || status === 'canRelease') return 'pull';
  if (status === 'refreshing') return 'refreshing';
  if (status === 'complete') return 'complete';
  return 'normal';
}

function prefersReducedMotion(): boolean {
  return (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  );
}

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

/**
 * 检查触点祖先链中是否存在尚未回到顶部的局部滚动容器，避免劫持内部滚动手势。
 */
function hasScrolledDescendant(target: EventTarget | null, root: HTMLElement): boolean {
  for (
    let cursor = target instanceof Element ? target : null;
    cursor && cursor !== root;
    cursor = cursor.parentElement
  ) {
    if (cursor.scrollTop > 0) {
      return true;
    }
  }
  return false;
}

/**
 * 指数渐进阻尼函数：小位移跟手，大位移阻力平滑递增；支持在回弹中途接手时从当前偏移连续衔接。
 */
function applyDampedDistance(
  rawDelta: number,
  startOffset: number,
  threshold: number,
  headHeight: number,
): number {
  const maxPull = Math.max(threshold * 2, headHeight * 2.4, 116);
  const clampedStart = Math.max(0, Math.min(maxPull, startOffset));
  if (rawDelta >= 0) {
    const damped =
      clampedStart +
      (maxPull - clampedStart) * (1 - Math.exp((-rawDelta * DAMPING_FACTOR) / maxPull));
    return Math.max(0, Math.min(maxPull, damped));
  }
  return Math.max(0, clampedStart + rawDelta * DAMPING_FACTOR);
}

/**
 * 根据当前下拉距离计算顶部提示栏透明度（[0, 16, headHeight] -> [0, 0.3, 1]）。
 */
function computeIndicatorOpacity(offset: number, headHeight: number): number {
  if (offset <= 0) return 0;
  if (headHeight <= 16) {
    return Math.max(0, Math.min(1, offset / Math.max(1, headHeight)));
  }
  if (offset <= 16) {
    return Math.max(0, Math.min(1, 0.3 * (offset / 16)));
  }
  return Math.max(0, Math.min(1, 0.3 + 0.7 * ((offset - 16) / (headHeight - 16))));
}

/**
 * 求解标准三次贝塞尔缓动曲线（默认 cubic-bezier(0.25, 0.1, 0.25, 1)），确保无过冲且平滑回弹。
 */
function solveCubicBezierY(x: number, x1 = 0.25, y1 = 0.1, x2 = 0.25, y2 = 1): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  const sampleAxis = (t: number, p1: number, p2: number): number => {
    const inv = 1 - t;
    return 3 * inv * inv * t * p1 + 3 * inv * t * t * p2 + t * t * t;
  };

  let low = 0;
  let high = 1;
  for (let i = 0; i < 14; i += 1) {
    const mid = (low + high) / 2;
    if (sampleAxis(mid, x1, x2) < x) {
      low = mid;
    } else {
      high = mid;
    }
  }
  return sampleAxis((low + high) / 2, y1, y2);
}

function renderPhaseIcon(status: Exclude<PullToRefreshStatus, 'normal'>): ReactNode {
  if (status === 'refreshing') {
    return (
      <span className="leaf-m-pull-to-refresh__icon" aria-hidden="true">
        <Loader2 className="leaf-m-pull-to-refresh__spinner" size={16} />
      </span>
    );
  }
  if (status === 'complete') {
    return (
      <span
        className="leaf-m-pull-to-refresh__icon leaf-m-pull-to-refresh__icon--complete"
        aria-hidden="true"
      >
        <CircleCheck size={14} />
      </span>
    );
  }
  return (
    <span className="leaf-m-pull-to-refresh__icon" aria-hidden="true">
      <ArrowDown
        className="leaf-m-pull-to-refresh__arrow"
        data-rotated={status === 'canRelease' ? 'true' : undefined}
        size={16}
      />
    </span>
  );
}

function areStaticTextsEqual(a: ReactNode, b: ReactNode): boolean {
  return Object.is(a, b);
}

/**
 * 移动端下拉刷新容器（PullToRefresh）。
 * 使用原生非被动 touch 监听防止浏览器原生下拉与滚动抢占手势，同时保留桌面鼠标 Pointer 拖拽支持；
 * 通过 rAF 缓动引擎与直接 DOM CSS 变量驱动指数阻尼与无反冲回弹，并在状态切换时提供图标与文字交叉渐变。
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
  const [displayStatus, setDisplayStatus] = useState<PullToRefreshStatus>('normal');
  const [active, setActive] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [phaseTransitionId, setPhaseTransitionId] = useState(0);
  const [exitingPhase, setExitingPhase] = useState<ExitingPhaseSnapshot | null>(null);
  const [pullTextTransitionId, setPullTextTransitionId] = useState(0);
  const [exitingPullText, setExitingPullText] = useState<ExitingTextSnapshot | null>(null);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const offsetRef = useRef(0);
  const rafIdRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const suppressClickUntilRef = useRef(0);

  const statusRef = useRef<PullToRefreshStatus>('normal');
  const displayStatusRef = useRef<PullToRefreshStatus>('normal');
  const headHeightRef = useRef(headHeight);
  headHeightRef.current = headHeight;

  const completeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pullTextTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const phaseIdRef = useRef(0);
  const pullTextIdRef = useRef(0);

  const pointerGestureRef = useRef<{
    active: boolean;
    pullingStarted: boolean;
    pointerId: number;
    startY: number;
    startOffset: number;
  } | null>(null);

  const touchGestureRef = useRef<{
    active: boolean;
    pullingStarted: boolean;
    lockedOut: boolean;
    startX: number;
    startY: number;
    startOffset: number;
  } | null>(null);

  const textPropsRef = useRef({
    pullingText,
    canReleaseText,
    refreshingText,
    completeText,
    renderText,
  });
  textPropsRef.current = {
    pullingText,
    canReleaseText,
    refreshingText,
    completeText,
    renderText,
  };

  const resolveStatusText = useCallback((target: PullToRefreshStatus): ReactNode => {
    const props = textPropsRef.current;
    if (props.renderText) return props.renderText(target);
    if (target === 'pulling') return props.pullingText;
    if (target === 'canRelease') return props.canReleaseText;
    if (target === 'refreshing') return props.refreshingText;
    if (target === 'complete') return props.completeText;
    return null;
  }, []);

  const clearExitingLayers = useCallback(() => {
    if (phaseTimerRef.current !== null) {
      clearTimeout(phaseTimerRef.current);
      phaseTimerRef.current = null;
    }
    if (pullTextTimerRef.current !== null) {
      clearTimeout(pullTextTimerRef.current);
      pullTextTimerRef.current = null;
    }
    setExitingPhase(null);
    setExitingPullText(null);
  }, []);

  const transitionDisplayStatus = useCallback(
    (nextStatus: Exclude<PullToRefreshStatus, 'normal'>) => {
      const prevStatus = displayStatusRef.current;
      if (prevStatus === nextStatus) return;

      displayStatusRef.current = nextStatus;
      setDisplayStatus(nextStatus);

      if (prevStatus === 'normal') {
        clearExitingLayers();
        setPhaseTransitionId(0);
        setPullTextTransitionId(0);
        return;
      }

      const prevGroup = getPhaseGroup(prevStatus);
      const nextGroup = getPhaseGroup(nextStatus);
      const reduceMotion = prefersReducedMotion();

      // 同处于下拉阶段（pulling <-> canRelease）时保持箭头连续旋转，仅文案交叉淡变
      if (prevGroup === 'pull' && nextGroup === 'pull') {
        const prevText = resolveStatusText(prevStatus);
        const nextText = resolveStatusText(nextStatus);
        if (areStaticTextsEqual(prevText, nextText)) {
          return;
        }
        if (reduceMotion) {
          if (pullTextTimerRef.current !== null) {
            clearTimeout(pullTextTimerRef.current);
            pullTextTimerRef.current = null;
          }
          setExitingPullText(null);
          return;
        }

        if (pullTextTimerRef.current !== null) {
          clearTimeout(pullTextTimerRef.current);
        }
        const nextTextId = ++pullTextIdRef.current;
        setExitingPullText(
          prevText !== null && prevText !== undefined ? { id: nextTextId, text: prevText } : null,
        );
        setPullTextTransitionId(nextTextId);
        pullTextTimerRef.current = setTimeout(() => {
          pullTextTimerRef.current = null;
          setExitingPullText((current) => (current?.id === nextTextId ? null : current));
        }, CONTENT_TRANSITION_MS);
        return;
      }

      // 跨阶段切换（如下拉 -> 正在刷新 -> 刷新成功）整行图标与文案交叉渐变
      if (pullTextTimerRef.current !== null) {
        clearTimeout(pullTextTimerRef.current);
        pullTextTimerRef.current = null;
      }
      setExitingPullText(null);

      if (reduceMotion) {
        if (phaseTimerRef.current !== null) {
          clearTimeout(phaseTimerRef.current);
          phaseTimerRef.current = null;
        }
        setExitingPhase(null);
        return;
      }

      if (phaseTimerRef.current !== null) {
        clearTimeout(phaseTimerRef.current);
      }
      const nextPhaseId = ++phaseIdRef.current;
      const prevText = resolveStatusText(prevStatus);
      setExitingPhase({
        id: nextPhaseId,
        status: prevStatus,
        text: prevText,
      });
      setPhaseTransitionId(nextPhaseId);
      phaseTimerRef.current = setTimeout(() => {
        phaseTimerRef.current = null;
        setExitingPhase((current) => (current?.id === nextPhaseId ? null : current));
      }, CONTENT_TRANSITION_MS);
    },
    [clearExitingLayers, resolveStatusText],
  );

  const applyOffsetToDom = useCallback((value: number) => {
    const clamped = Math.max(0, value);
    offsetRef.current = clamped;
    const el = rootRef.current;
    if (!el) return;

    const activeHeadHeight = headHeightRef.current;
    const visibleHeadHeight = Math.min(clamped, activeHeadHeight);
    const opacity = computeIndicatorOpacity(clamped, activeHeadHeight);

    el.style.setProperty('--leaf-m-ptr-pull', `${clamped.toFixed(2)}px`);
    el.style.setProperty('--leaf-m-ptr-head-height', `${visibleHeadHeight.toFixed(2)}px`);
    el.style.setProperty('--leaf-m-ptr-head-opacity', opacity.toFixed(3));
  }, []);

  const stopOffsetAnimation = useCallback(() => {
    if (rafIdRef.current !== null) {
      if (typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafIdRef.current);
      }
      rafIdRef.current = null;
    }
  }, []);

  const animateOffsetTo = useCallback(
    (target: number, onComplete?: () => void) => {
      stopOffsetAnimation();
      const from = offsetRef.current;
      if (
        Math.abs(target - from) < 0.05 ||
        prefersReducedMotion() ||
        typeof requestAnimationFrame !== 'function'
      ) {
        applyOffsetToDom(target);
        onComplete?.();
        return;
      }

      let startTime: number | null = null;
      const step = (timestamp: number) => {
        if (!mountedRef.current) {
          rafIdRef.current = null;
          return;
        }
        if (startTime === null) {
          startTime = timestamp;
        }
        const elapsed = Math.max(0, timestamp - startTime);
        const progress = Math.min(1, elapsed / SETTLE_DURATION_MS);
        const eased = solveCubicBezierY(progress);
        applyOffsetToDom(from + (target - from) * eased);

        if (progress < 1) {
          rafIdRef.current = requestAnimationFrame(step);
        } else {
          rafIdRef.current = null;
          applyOffsetToDom(target);
          onComplete?.();
        }
      };

      rafIdRef.current = requestAnimationFrame(step);
    },
    [applyOffsetToDom, stopOffsetAnimation],
  );

  // 当 headHeight 动态变化且存在活动偏移时同步刷新提示区高度与透明度
  useEffect(() => {
    headHeightRef.current = headHeight;
    if (offsetRef.current > 0) {
      applyOffsetToDom(offsetRef.current);
    }
  }, [headHeight, applyOffsetToDom]);

  const updateLogicalStatus = useCallback((nextStatus: PullToRefreshStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }, []);

  const retractToRest = useCallback(() => {
    updateLogicalStatus('normal');
    animateOffsetTo(0, () => {
      if (!mountedRef.current) return;
      setActive(false);
      displayStatusRef.current = 'normal';
      setDisplayStatus('normal');
      setPhaseTransitionId(0);
      setPullTextTransitionId(0);
      clearExitingLayers();
    });
  }, [animateOffsetTo, clearExitingLayers, updateLogicalStatus]);

  const runRefresh = useCallback(async () => {
    if (completeTimerRef.current !== null) {
      clearTimeout(completeTimerRef.current);
      completeTimerRef.current = null;
    }

    setActive(true);
    updateLogicalStatus('refreshing');
    transitionDisplayStatus('refreshing');
    animateOffsetTo(headHeightRef.current);

    try {
      await onRefresh?.();
    } catch {
      if (!mountedRef.current) return;
      retractToRest();
      return;
    }

    if (!mountedRef.current) return;

    if (completeDelay <= 0) {
      retractToRest();
      return;
    }

    updateLogicalStatus('complete');
    transitionDisplayStatus('complete');
    completeTimerRef.current = setTimeout(() => {
      completeTimerRef.current = null;
      if (!mountedRef.current) return;
      retractToRest();
    }, completeDelay);
  }, [
    animateOffsetTo,
    completeDelay,
    onRefresh,
    retractToRest,
    transitionDisplayStatus,
    updateLogicalStatus,
  ]);

  // 将最新属性与回调存入 ref，保证原生非被动 touch 监听仅挂载一次且随时读取最新状态
  const latestRef = useRef({
    disabled,
    threshold,
    headHeight,
    runRefresh,
    retractToRest,
    updateLogicalStatus,
    transitionDisplayStatus,
    applyOffsetToDom,
    stopOffsetAnimation,
  });
  latestRef.current = {
    disabled,
    threshold,
    headHeight,
    runRefresh,
    retractToRest,
    updateLogicalStatus,
    transitionDisplayStatus,
    applyOffsetToDom,
    stopOffsetAnimation,
  };

  useEffect(() => {
    mountedRef.current = true;
    const el = rootRef.current;
    if (!el) return;

    const handleTouchStart = (event: TouchEvent) => {
      const currentStatus = statusRef.current;
      if (
        latestRef.current.disabled ||
        currentStatus === 'refreshing' ||
        currentStatus === 'complete' ||
        event.touches?.length !== 1 ||
        findNearestScrollTop(el) > 1 ||
        hasScrolledDescendant(event.target, el)
      ) {
        touchGestureRef.current = null;
        return;
      }

      const touch = event.touches[0];
      if (!touch) return;

      // 若处于回弹归零途中再次接手，暂停动画并保留当前偏移作为新起点
      if (offsetRef.current > 0) {
        latestRef.current.stopOffsetAnimation();
      }

      touchGestureRef.current = {
        active: true,
        pullingStarted: false,
        lockedOut: false,
        startX: touch.clientX,
        startY: touch.clientY,
        startOffset: offsetRef.current,
      };
    };

    const handleTouchMove = (event: TouchEvent) => {
      const gesture = touchGestureRef.current;
      if (!gesture?.active || gesture.lockedOut) return;

      if (event.touches?.length !== 1) {
        gesture.lockedOut = true;
        gesture.active = false;
        if (!gesture.pullingStarted && offsetRef.current > 0 && statusRef.current === 'normal') {
          latestRef.current.retractToRest();
        }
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
          if (offsetRef.current > 0 && statusRef.current === 'normal') {
            latestRef.current.retractToRest();
          }
          return;
        }

        // 死区内既不锁死也不 preventDefault，避免落指微抖动误杀后续上滑滚动
        if (Math.max(absX, absY) < TOUCH_ACTIVATE_PX) return;

        // 明确向上滚动、横向滑动或容器未在顶部时立即放行给浏览器原生滚动
        if (dy <= 0 || absX >= dy || findNearestScrollTop(el) > 1) {
          gesture.lockedOut = true;
          gesture.active = false;
          if (offsetRef.current > 0 && statusRef.current === 'normal') {
            latestRef.current.retractToRest();
          }
          return;
        }

        gesture.pullingStarted = true;
        gesture.startY += TOUCH_ACTIVATE_PX;
        setActive(true);
        setDragging(true);
        event.preventDefault();
      } else if (event.cancelable) {
        event.preventDefault();
      }

      const rawDelta = touch.clientY - gesture.startY;
      const damped = applyDampedDistance(
        rawDelta,
        gesture.startOffset,
        activeThreshold,
        activeHeadHeight,
      );
      latestRef.current.applyOffsetToDom(damped);

      if (damped > CLICK_SUPPRESS_THRESHOLD_PX) {
        suppressClickUntilRef.current = Date.now() + CLICK_SUPPRESS_MS;
      }

      const nextStatus: Exclude<PullToRefreshStatus, 'normal'> =
        damped >= activeThreshold ? 'canRelease' : 'pulling';
      if (statusRef.current !== nextStatus) {
        latestRef.current.updateLogicalStatus(nextStatus);
        latestRef.current.transitionDisplayStatus(nextStatus);
      }
    };

    const handleTouchEnd = () => {
      const gesture = touchGestureRef.current;
      touchGestureRef.current = null;

      if (!gesture?.pullingStarted) {
        if (offsetRef.current > 0 && statusRef.current === 'normal') {
          latestRef.current.retractToRest();
        }
        return;
      }

      setDragging(false);
      if (offsetRef.current > CLICK_SUPPRESS_THRESHOLD_PX) {
        suppressClickUntilRef.current = Date.now() + CLICK_SUPPRESS_MS;
      }

      if (offsetRef.current >= latestRef.current.threshold) {
        void latestRef.current.runRefresh();
      } else {
        latestRef.current.retractToRest();
      }
    };

    const handleClickCapture = (event: MouseEvent) => {
      if (Date.now() < suppressClickUntilRef.current) {
        event.preventDefault();
        event.stopPropagation();
      }
    };

    el.addEventListener('touchstart', handleTouchStart, { passive: true });
    el.addEventListener('touchmove', handleTouchMove, { passive: false });
    el.addEventListener('touchend', handleTouchEnd, { passive: true });
    el.addEventListener('touchcancel', handleTouchEnd, { passive: true });
    el.addEventListener('click', handleClickCapture, true);

    return () => {
      mountedRef.current = false;
      stopOffsetAnimation();
      if (completeTimerRef.current !== null) {
        clearTimeout(completeTimerRef.current);
        completeTimerRef.current = null;
      }
      if (phaseTimerRef.current !== null) {
        clearTimeout(phaseTimerRef.current);
        phaseTimerRef.current = null;
      }
      if (pullTextTimerRef.current !== null) {
        clearTimeout(pullTextTimerRef.current);
        pullTextTimerRef.current = null;
      }
      el.removeEventListener('touchstart', handleTouchStart);
      el.removeEventListener('touchmove', handleTouchMove);
      el.removeEventListener('touchend', handleTouchEnd);
      el.removeEventListener('touchcancel', handleTouchEnd);
      el.removeEventListener('click', handleClickCapture, true);
    };
  }, [stopOffsetAnimation]);

  // 桌面端鼠标/触控笔走 Pointer 通道，真机触控已在上方由原生非被动 Touch 接管
  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    const currentStatus = statusRef.current;
    if (
      event.pointerType === 'touch' ||
      disabled ||
      event.button > 0 ||
      currentStatus === 'refreshing' ||
      currentStatus === 'complete'
    ) {
      return;
    }
    const rootEl = rootRef.current;
    if (
      !rootEl ||
      findNearestScrollTop(rootEl) > 1 ||
      hasScrolledDescendant(event.target, rootEl)
    ) {
      return;
    }

    if (offsetRef.current > 0) {
      stopOffsetAnimation();
    }

    pointerGestureRef.current = {
      active: true,
      pullingStarted: false,
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset: offsetRef.current,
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
        if (offsetRef.current > 0 && statusRef.current === 'normal') {
          retractToRest();
        }
        return;
      }
      gesture.pullingStarted = true;
      gesture.startY += POINTER_ACTIVATE_PX;
      setActive(true);
      setDragging(true);
      if (typeof rootRef.current?.setPointerCapture === 'function') {
        try {
          rootRef.current.setPointerCapture(event.pointerId);
        } catch {
          // 忽略虚拟指针环境捕获异常
        }
      }
    }

    const rawDelta = event.clientY - gesture.startY;
    const damped = applyDampedDistance(rawDelta, gesture.startOffset, threshold, headHeight);
    applyOffsetToDom(damped);

    if (damped > CLICK_SUPPRESS_THRESHOLD_PX) {
      suppressClickUntilRef.current = Date.now() + CLICK_SUPPRESS_MS;
    }

    const nextStatus: Exclude<PullToRefreshStatus, 'normal'> =
      damped >= threshold ? 'canRelease' : 'pulling';
    if (statusRef.current !== nextStatus) {
      updateLogicalStatus(nextStatus);
      transitionDisplayStatus(nextStatus);
    }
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

    if (!pullingStarted) {
      if (offsetRef.current > 0 && statusRef.current === 'normal') {
        retractToRest();
      }
      return;
    }

    if (offsetRef.current > CLICK_SUPPRESS_THRESHOLD_PX) {
      suppressClickUntilRef.current = Date.now() + CLICK_SUPPRESS_MS;
    }

    if (offsetRef.current >= threshold) {
      void runRefresh();
    } else {
      retractToRest();
    }
  };

  const activeText = displayStatus === 'normal' ? null : resolveStatusText(displayStatus);
  const renderActiveText = () => {
    if (displayStatus === 'normal') return null;
    if (getPhaseGroup(displayStatus) === 'pull' && (exitingPullText || pullTextTransitionId > 0)) {
      return (
        <span className="leaf-m-pull-to-refresh__text-stage">
          {exitingPullText ? (
            <span
              key={`pull-text-exit-${exitingPullText.id}`}
              className="leaf-m-pull-to-refresh__text leaf-m-pull-to-refresh__text--exiting"
              aria-hidden="true"
            >
              {exitingPullText.text}
            </span>
          ) : null}
          {activeText !== null && activeText !== undefined ? (
            <span
              key={`pull-text-active-${pullTextTransitionId}`}
              className={
                pullTextTransitionId > 0
                  ? 'leaf-m-pull-to-refresh__text leaf-m-pull-to-refresh__text--entering'
                  : 'leaf-m-pull-to-refresh__text'
              }
            >
              {activeText}
            </span>
          ) : null}
        </span>
      );
    }

    if (activeText === null || activeText === undefined) return null;
    return <span className="leaf-m-pull-to-refresh__text">{activeText}</span>;
  };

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
      data-display-status={displayStatus}
      data-active={active ? 'true' : undefined}
      data-dragging={dragging ? 'true' : undefined}
      style={{ '--leaf-m-ptr-head': `${headHeight}px`, ...style } as CSSProperties}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
    >
      <div
        className="leaf-m-pull-to-refresh__head"
        role="status"
        aria-live="polite"
        aria-hidden={displayStatus === 'normal' ? 'true' : undefined}
      >
        {exitingPhase ? (
          <div
            key={`phase-exit-${exitingPhase.id}`}
            className="leaf-m-pull-to-refresh__content leaf-m-pull-to-refresh__content--exiting"
            data-phase-status={exitingPhase.status}
            aria-hidden="true"
          >
            {renderPhaseIcon(exitingPhase.status)}
            {exitingPhase.text !== null && exitingPhase.text !== undefined ? (
              <span className="leaf-m-pull-to-refresh__text">{exitingPhase.text}</span>
            ) : null}
          </div>
        ) : null}
        {displayStatus !== 'normal' ? (
          <div
            key={`phase-active-${phaseTransitionId}`}
            className={
              phaseTransitionId > 0
                ? 'leaf-m-pull-to-refresh__content leaf-m-pull-to-refresh__content--entering'
                : 'leaf-m-pull-to-refresh__content'
            }
            data-phase-status={displayStatus}
          >
            {renderPhaseIcon(displayStatus)}
            {renderActiveText()}
          </div>
        ) : null}
      </div>
      <div className="leaf-m-pull-to-refresh__track">
        <div className="leaf-m-pull-to-refresh__body">{children}</div>
      </div>
    </div>
  );
}
