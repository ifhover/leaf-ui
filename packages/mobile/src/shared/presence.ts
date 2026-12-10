import { useEffect, useRef, useState } from 'react';

export type PresenceState = 'enter' | 'open' | 'closing';

/**
 * 管理浮层的进入、展示、退出过渡生命周期。
 * 无论初始是否 open，首帧均同步挂载节点并将状态锁定为 enter，避免 rAF 与异步挂载竞态导致跳过进入动画；
 * 关闭后等待退场时长结束再卸载 DOM。
 */
export function usePresence(
  open: boolean,
  duration = 260,
  onAfterClose?: () => void,
): { mounted: boolean; state: PresenceState } {
  const [unmountPending, setUnmountPending] = useState(open);
  const [state, setState] = useState<PresenceState>('enter');
  const mountedRef = useRef(open);
  const afterCloseRef = useRef(onAfterClose);
  afterCloseRef.current = onAfterClose;
  const hasOpenedRef = useRef(open);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // open 转为 true 的同一次渲染即刻挂载 DOM 且锁定为 enter，确保浏览器先提交初始关键帧再开始过渡
  const mounted = open || unmountPending;
  const effectiveState: PresenceState = open && !unmountPending ? 'enter' : state;

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      hasOpenedRef.current = true;
      mountedRef.current = true;
      setUnmountPending(true);
      setState('enter');

      let frameA = 0;
      let frameB = 0;
      if (typeof requestAnimationFrame === 'function') {
        frameA = requestAnimationFrame(() => {
          frameB = requestAnimationFrame(() => {
            setState('open');
          });
        });
      } else {
        setState('open');
      }
      return () => {
        if (typeof cancelAnimationFrame === 'function') {
          cancelAnimationFrame(frameA);
          cancelAnimationFrame(frameB);
        }
      };
    }

    if (!mountedRef.current) return;
    setState('closing');

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timeoutDuration = prefersReducedMotion ? 0 : duration;

    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null;
      mountedRef.current = false;
      setUnmountPending(false);
      setState('enter');
      if (hasOpenedRef.current) {
        hasOpenedRef.current = false;
        afterCloseRef.current?.();
      }
    }, timeoutDuration);

    return () => {
      if (closeTimerRef.current !== null) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [open, duration]);

  return { mounted, state: effectiveState };
}
