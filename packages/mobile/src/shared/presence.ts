import { useEffect, useRef, useState } from 'react';

export type PresenceState = 'enter' | 'open' | 'closing';

/**
 * 管理浮层的进入、展示、退出过渡生命周期。
 * 无论初始是否 open，首帧均从 enter 态起步，确保每次打开都完整播放进入过渡动画；
 * 关闭后等待退场时长结束再卸载 DOM。
 */
export function usePresence(
  open: boolean,
  duration = 260,
  onAfterClose?: () => void,
): { mounted: boolean; state: PresenceState } {
  const [mounted, setMounted] = useState(open);
  const [state, setState] = useState<PresenceState>('enter');
  const mountedRef = useRef(open);
  const afterCloseRef = useRef(onAfterClose);
  afterCloseRef.current = onAfterClose;
  const hasOpenedRef = useRef(open);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (closeTimerRef.current !== null) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }

    if (open) {
      hasOpenedRef.current = true;
      mountedRef.current = true;
      setMounted(true);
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
      setMounted(false);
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

  return { mounted, state };
}
