import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  useEffect,
  useRef,
  useState,
} from 'react';
import type { PickerColumn, PickerOptionValue } from './picker-types';

export interface PickerColumnViewProps {
  options: PickerColumn;
  value?: PickerOptionValue;
  itemHeight: number;
  visibleItemCount: number;
  columnIndex: number;
  onSelect: (value: PickerOptionValue, index: number) => void;
  onDraggingChange?: (columnIndex: number, dragging: boolean) => void;
}

const RUBBER_DAMPING = 0.32;
const DRAG_ACTIVATE_PX = 4;
const MOMENTUM_WINDOW_MS = 100;
const RELEASE_PAUSE_MS = 60;
const MIN_VELOCITY_DT_MS = 12;
const FLICK_VELOCITY_THRESHOLD = 0.48;
const MIN_FLICK_DISTANCE_PX = 24;
const MAX_FLICK_VELOCITY = 2.4;
const FLICK_BASE_VELOCITY = 0.3;
const FLICK_DECEL = 0.0024;
const DEFAULT_SNAP_MS = 240;
const WHEEL_EASING = 'cubic-bezier(0.23, 1, 0.32, 1)';
const WHEEL_STEP_THRESHOLD = 48;
const WHEEL_RESET_GAP_MS = 180;
const WHEEL_COOLDOWN_MS = 110;

/** 从元素计算样式中解析当前 Y 轴实时平移值，用于在动画中途抓停滚轮 */
function readComputedTranslateY(element: HTMLElement | null): number | null {
  if (!element || typeof window === 'undefined' || typeof window.getComputedStyle !== 'function') {
    return null;
  }
  const transform = window.getComputedStyle(element).transform;
  if (!transform || transform === 'none') return null;

  if (transform.startsWith('matrix3d(')) {
    const parts = transform.slice(9, -1).split(',');
    const ty = Number.parseFloat(parts[13] ?? '');
    return Number.isFinite(ty) ? ty : null;
  }
  if (transform.startsWith('matrix(')) {
    const parts = transform.slice(7, -1).split(',');
    const ty = Number.parseFloat(parts[5] ?? '');
    return Number.isFinite(ty) ? ty : null;
  }
  return null;
}

/** 寻找距离 targetIndex 最近的非禁用选项索引 */
export function findNearestEnabledIndex(options: PickerColumn, targetIndex: number): number {
  if (options.length === 0) return -1;
  const clamped = Math.max(0, Math.min(options.length - 1, Math.round(targetIndex)));
  if (!options[clamped]?.disabled) return clamped;

  for (let delta = 1; delta < options.length; delta += 1) {
    const forward = clamped + delta;
    if (forward < options.length && !options[forward]?.disabled) {
      return forward;
    }
    const backward = clamped - delta;
    if (backward >= 0 && !options[backward]?.disabled) {
      return backward;
    }
  }
  return clamped;
}

/** 按方向寻找下一个非禁用索引 */
function stepEnabledIndex(options: PickerColumn, currentIndex: number, step: -1 | 1): number {
  if (options.length === 0) return -1;
  let next = currentIndex + step;
  while (next >= 0 && next < options.length) {
    if (!options[next]?.disabled) return next;
    next += step;
  }
  return currentIndex;
}

/** 计算离开中心位置时的圆柱向心纵向收拢位移（px） */
export function computeCurvePull(absDelta: number): number {
  return Math.min(30, absDelta ** 2.15 * 2.25);
}

/** 按圆柱 3D 投影外沿计算滚轮舞台高度，消除边缘留白 */
export function computePickerStageHeight(itemHeight: number, visibleItemCount: number): number {
  if (visibleItemCount <= 1) return itemHeight;
  const halfCount = Math.max(0, (visibleItemCount - 1) / 2);
  const outerCenterDist = halfCount * itemHeight - computeCurvePull(halfCount);
  return Math.round((outerCenterDist + itemHeight * 0.36) * 2);
}

/** 根据列选项与传入值确定当前有效索引 */
export function resolveColumnIndex(
  options: PickerColumn,
  value: PickerOptionValue | undefined,
): number {
  if (options.length === 0) return -1;
  if (value !== undefined) {
    const matched = options.findIndex((item) => item.value === value && !item.disabled);
    if (matched >= 0) return matched;
  }
  const firstEnabled = options.findIndex((item) => !item.disabled);
  return firstEnabled >= 0 ? firstEnabled : 0;
}

export function PickerColumnView({
  options,
  value,
  itemHeight,
  visibleItemCount,
  columnIndex,
  onSelect,
  onDraggingChange,
}: PickerColumnViewProps) {
  const stageHeight = computePickerStageHeight(itemHeight, visibleItemCount);
  const baseOffset = (stageHeight - itemHeight) / 2;
  const activeIndex = resolveColumnIndex(options, value);
  const restOffset = activeIndex >= 0 ? baseOffset - activeIndex * itemHeight : baseOffset;

  const [offset, setOffset] = useState(restOffset);
  const offsetRef = useRef(restOffset);
  const [dragging, setDragging] = useState(false);
  const [paused, setPaused] = useState(false);
  const [snapDuration, setSnapDuration] = useState(DEFAULT_SNAP_MS);

  const updateOffset = (nextOffset: number) => {
    offsetRef.current = nextOffset;
    setOffset(nextOffset);
  };

  const trackRef = useRef<HTMLDivElement | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const wheelDeltaRef = useRef(0);
  const wheelLastTimeRef = useRef(0);
  const wheelCooldownUntilRef = useRef(0);
  const wheelHandlerRef = useRef<((event: WheelEvent) => void) | null>(null);
  const suppressClickRef = useRef(false);
  const gestureRef = useRef<{
    active: boolean;
    moved: boolean;
    pointerId: number;
    startY: number;
    startOffset: number;
    samples: Array<{ y: number; time: number }>;
  } | null>(null);

  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 外部选中值或列配置改变时，同步静止偏移位置
  useEffect(() => {
    if (!dragging && !paused) {
      offsetRef.current = restOffset;
      setOffset(restOffset);
    }
  }, [restOffset, dragging, paused]);

  const updateDragging = (nextDragging: boolean) => {
    setDragging(nextDragging);
    onDraggingChange?.(columnIndex, nextDragging);
  };

  const minOffset = baseOffset - Math.max(0, options.length - 1) * itemHeight;
  const maxOffset = baseOffset;

  const commitIndex = (nextIndex: number, durationMs = DEFAULT_SNAP_MS) => {
    if (nextIndex < 0 || nextIndex >= options.length) return;
    const option = options[nextIndex];
    if (!option || option.disabled) return;
    setSnapDuration(durationMs);
    updateOffset(baseOffset - nextIndex * itemHeight);
    if (option.value !== value) {
      onSelect(option.value, nextIndex);
    }
  };

  // 以非 passive 监听捕获滚轮输入并做阈值累计与冷却去抖，避免单格滚轮或触摸板惯性连跳
  wheelHandlerRef.current = (event: WheelEvent) => {
    if (options.length === 0 || event.deltaY === 0) return;
    event.preventDefault();

    const now = Date.now();
    if (now < wheelCooldownUntilRef.current) {
      wheelDeltaRef.current = 0;
      return;
    }

    if (
      now - wheelLastTimeRef.current > WHEEL_RESET_GAP_MS ||
      (wheelDeltaRef.current !== 0 && Math.sign(wheelDeltaRef.current) !== Math.sign(event.deltaY))
    ) {
      wheelDeltaRef.current = 0;
    }

    wheelLastTimeRef.current = now;
    wheelDeltaRef.current += event.deltaY;

    if (Math.abs(wheelDeltaRef.current) < WHEEL_STEP_THRESHOLD) return;

    const step: -1 | 1 = wheelDeltaRef.current > 0 ? 1 : -1;
    wheelDeltaRef.current = 0;
    wheelCooldownUntilRef.current = now + WHEEL_COOLDOWN_MS;

    const next = stepEnabledIndex(options, activeIndex, step);
    if (next !== activeIndex) {
      commitIndex(next, DEFAULT_SNAP_MS);
    }
  };

  useEffect(() => {
    const trackEl = trackRef.current;
    if (!trackEl) return;
    const onWheelNative = (event: WheelEvent) => {
      wheelHandlerRef.current?.(event);
    };
    trackEl.addEventListener('wheel', onWheelNative, { passive: false });
    return () => {
      trackEl.removeEventListener('wheel', onWheelNative);
    };
  }, []);

  const handlePointerDown = (event: ReactPointerEvent<HTMLDivElement>) => {
    if (options.length === 0 || event.button > 0) return;
    suppressClickRef.current = false;

    const liveOffset = readComputedTranslateY(listRef.current);
    let initialOffset = offsetRef.current;
    if (liveOffset !== null && Math.abs(liveOffset - offsetRef.current) > 0.5) {
      initialOffset = liveOffset;
      suppressClickRef.current = true;
      setPaused(true);
      updateOffset(liveOffset);
    }

    gestureRef.current = {
      active: true,
      moved: false,
      pointerId: event.pointerId,
      startY: event.clientY,
      startOffset: initialOffset,
      samples: [{ y: event.clientY, time: Date.now() }],
    };
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture?.active || gesture.pointerId !== event.pointerId) return;

    const deltaY = event.clientY - gesture.startY;
    if (!gesture.moved) {
      if (Math.abs(deltaY) < DRAG_ACTIVATE_PX) return;
      gesture.moved = true;
      suppressClickRef.current = true;
      setPaused(false);
      updateDragging(true);
      const trackEl = trackRef.current;
      if (trackEl && typeof trackEl.setPointerCapture === 'function') {
        try {
          trackEl.setPointerCapture(event.pointerId);
        } catch {
          // 忽略虚拟环境指针捕获异常
        }
      }
    }

    const now = Date.now();
    gesture.samples.push({ y: event.clientY, time: now });
    // 只保留最近速度采样窗口
    while (
      gesture.samples.length > 2 &&
      gesture.samples[0] &&
      now - gesture.samples[0].time > MOMENTUM_WINDOW_MS
    ) {
      gesture.samples.shift();
    }

    let rawOffset = gesture.startOffset + deltaY;
    // 超出首尾边界时应用橡皮筋阻尼
    if (rawOffset > maxOffset) {
      rawOffset = maxOffset + (rawOffset - maxOffset) * RUBBER_DAMPING;
    } else if (rawOffset < minOffset) {
      rawOffset = minOffset + (rawOffset - minOffset) * RUBBER_DAMPING;
    }
    updateOffset(rawOffset);
  };

  const finishGesture = (event: ReactPointerEvent<HTMLDivElement>) => {
    const gesture = gestureRef.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;

    const trackEl = trackRef.current;
    if (
      gesture.moved &&
      trackEl &&
      typeof trackEl.releasePointerCapture === 'function' &&
      typeof trackEl.hasPointerCapture === 'function'
    ) {
      try {
        if (trackEl.hasPointerCapture(event.pointerId)) {
          trackEl.releasePointerCapture(event.pointerId);
        }
      } catch {
        // 忽略释放异常
      }
    }

    const moved = gesture.moved;
    const samples = gesture.samples;
    const totalDeltaY = event.clientY - gesture.startY;
    gestureRef.current = null;
    setPaused(false);
    updateDragging(false);

    const currentOffset = offsetRef.current;
    if (!moved) {
      // 仅在中途抓停未点击选项时就近吸附回稳
      if (Math.abs(currentOffset - restOffset) > 0.5) {
        const nearestIndex = findNearestEnabledIndex(
          options,
          (baseOffset - currentOffset) / itemHeight,
        );
        commitIndex(nearestIndex, DEFAULT_SNAP_MS);
      }
      return;
    }

    const now = Date.now();
    const firstSample = samples[0];
    const lastSample = samples[samples.length - 1];
    let velocity = 0;

    // 停顿瞄准后再松手、位移不足或有效窗口过短时，不触发惯性滑行
    if (
      firstSample &&
      lastSample &&
      now - lastSample.time <= RELEASE_PAUSE_MS &&
      Math.abs(totalDeltaY) >= MIN_FLICK_DISTANCE_PX
    ) {
      const dt = lastSample.time - firstSample.time;
      if (dt >= MIN_VELOCITY_DT_MS) {
        velocity = (lastSample.y - firstSample.y) / dt;
      }
    }

    let momentumDistance = 0;
    if (Math.abs(velocity) >= FLICK_VELOCITY_THRESHOLD) {
      const cappedSpeed = Math.min(Math.abs(velocity), MAX_FLICK_VELOCITY);
      const excessV = Math.max(0, cappedSpeed - FLICK_BASE_VELOCITY);
      momentumDistance = Math.sign(velocity) * ((excessV * excessV) / (2 * FLICK_DECEL));
    }

    const projectedOffset = Math.max(
      minOffset,
      Math.min(maxOffset, currentOffset + momentumDistance),
    );
    const rawIndex = (baseOffset - projectedOffset) / itemHeight;
    const snappedIndex = findNearestEnabledIndex(options, rawIndex);
    const snappedOffset = baseOffset - snappedIndex * itemHeight;
    const travelPx = Math.abs(snappedOffset - currentOffset);
    // 按滑行距离平滑收敛减速时长，避免过冲或急刹
    const adaptiveDuration = Math.round(Math.max(220, Math.min(460, 200 + travelPx * 0.45)));
    commitIndex(snappedIndex, adaptiveDuration);
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (options.length === 0) return;
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      commitIndex(stepEnabledIndex(options, activeIndex, 1));
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      commitIndex(stepEnabledIndex(options, activeIndex, -1));
    } else if (event.key === 'Home') {
      event.preventDefault();
      commitIndex(findNearestEnabledIndex(options, 0));
    } else if (event.key === 'End') {
      event.preventDefault();
      commitIndex(findNearestEnabledIndex(options, options.length - 1));
    }
  };

  const virtualIndex = itemHeight > 0 ? (baseOffset - offset) / itemHeight : 0;
  const visibleRadius = Math.ceil(visibleItemCount / 2) + 1.5;
  const disableTransition = dragging || paused || prefersReducedMotion;
  const transitionValue = disableTransition
    ? 'none'
    : `transform ${snapDuration}ms ${WHEEL_EASING}`;
  const itemTransitionValue = disableTransition
    ? 'none'
    : `transform ${snapDuration}ms ${WHEEL_EASING}, opacity ${snapDuration}ms ${WHEEL_EASING}, color 140ms ease`;

  return (
    <div
      ref={trackRef}
      role="listbox"
      tabIndex={0}
      aria-label={`第 ${columnIndex + 1} 列选项`}
      className="leaf-m-picker__column"
      data-dragging={dragging ? 'true' : undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={finishGesture}
      onPointerCancel={finishGesture}
      onKeyDown={handleKeyDown}
    >
      <div
        ref={listRef}
        className="leaf-m-picker__list"
        style={{
          transform: `translate3d(0, ${offset}px, 0)`,
          transition: transitionValue,
        }}
      >
        {options.map((option, index) => {
          const isSelected = index === activeIndex;
          const delta = index - virtualIndex;
          const absDelta = Math.abs(delta);
          const isCenterFocus = absDelta < 0.45 && !option.disabled;

          const itemStyle: CSSProperties = {
            height: `${itemHeight}px`,
            transition: itemTransitionValue,
          };

          if (absDelta <= visibleRadius) {
            const scale = Math.max(0.8, 1 - absDelta * 0.055);
            const opacity = option.disabled
              ? Math.max(0.14, 0.36 - absDelta * 0.06)
              : Math.max(0.24, 1 - absDelta * 0.2);
            const rotateX = prefersReducedMotion
              ? 0
              : Math.max(-64, Math.min(64, -delta * (16 + absDelta * 1.6)));
            const curvePull = prefersReducedMotion
              ? 0
              : -Math.sign(delta) * computeCurvePull(absDelta);
            itemStyle.transform =
              rotateX === 0
                ? `scale(${scale.toFixed(3)})`
                : `translate3d(0, ${curvePull.toFixed(2)}px, 0) rotateX(${rotateX.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
            itemStyle.opacity = Number(opacity.toFixed(3));
          } else {
            itemStyle.opacity = 0;
          }

          return (
            <button
              key={String(option.value)}
              type="button"
              role="option"
              aria-selected={isSelected}
              aria-disabled={option.disabled || undefined}
              disabled={option.disabled}
              className="leaf-m-picker__item"
              data-selected={!dragging && isSelected ? 'true' : undefined}
              data-active={isCenterFocus ? 'true' : undefined}
              data-disabled={option.disabled ? 'true' : undefined}
              style={itemStyle}
              onClick={() => {
                if (suppressClickRef.current) {
                  suppressClickRef.current = false;
                  return;
                }
                if (!option.disabled) {
                  commitIndex(index);
                }
              }}
            >
              <span className="leaf-m-picker__item-label">{option.label}</span>
              {option.hint !== undefined ? (
                <span className="leaf-m-picker__item-hint">{option.hint}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
