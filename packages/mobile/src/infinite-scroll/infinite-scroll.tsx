import { Loader2 } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';
import type { InfiniteScrollProps } from './infinite-scroll-types';

function findScrollParent(element: HTMLElement | null): HTMLElement | null {
  let cursor = element?.parentElement ?? null;
  while (cursor && cursor !== document.body && cursor !== document.documentElement) {
    const style =
      typeof window !== 'undefined' && typeof window.getComputedStyle === 'function'
        ? window.getComputedStyle(cursor)
        : null;
    if (
      style &&
      (style.overflowY === 'auto' || style.overflowY === 'scroll' || style.overflowY === 'overlay')
    ) {
      return cursor;
    }
    cursor = cursor.parentElement;
  }
  return null;
}

/**
 * 移动端列表触底加载组件（InfiniteScroll）。
 * 结合 IntersectionObserver 与最近可滚动容器距离兜底检测，自动互斥防并发、支持暂停与安全补检，并在失败时支持点击重试。
 */
export function InfiniteScroll({
  hasMore,
  loadMore,
  threshold = 120,
  disabled = false,
  loadingText = '加载中...',
  noMoreText = '没有更多了',
  errorText = '加载失败，点击重试',
  children,
  className,
  style,
}: InfiniteScrollProps) {
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);

  const rootRef = useRef<HTMLDivElement | null>(null);
  const loadingRef = useRef(false);
  const failedRef = useRef(false);
  const hasMoreRef = useRef(hasMore);
  const disabledRef = useRef(disabled);
  const rafIdRef = useRef<number | null>(null);
  const loadMoreRef = useRef(loadMore);
  const checkPositionRef = useRef<(() => void) | null>(null);

  hasMoreRef.current = hasMore;
  disabledRef.current = disabled;
  loadMoreRef.current = loadMore;

  useEffect(() => {
    return () => {
      if (rafIdRef.current !== null && typeof cancelAnimationFrame === 'function') {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, []);

  const triggerLoad = useCallback(async (isManualRetry = false) => {
    if (!hasMoreRef.current || disabledRef.current || loadingRef.current) return;
    if (failedRef.current && !isManualRetry) return;

    if (rafIdRef.current !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafIdRef.current);
      rafIdRef.current = null;
    }

    const prevTop = rootRef.current?.getBoundingClientRect().top ?? 0;
    let succeeded = false;

    loadingRef.current = true;
    failedRef.current = false;
    setLoading(true);
    setFailed(false);

    try {
      await loadMoreRef.current();
      succeeded = true;
    } catch {
      failedRef.current = true;
      setFailed(true);
    } finally {
      loadingRef.current = false;
      setLoading(false);

      if (
        succeeded &&
        hasMoreRef.current &&
        !disabledRef.current &&
        !failedRef.current &&
        typeof requestAnimationFrame === 'function'
      ) {
        rafIdRef.current = requestAnimationFrame(() => {
          rafIdRef.current = null;
          const currentEl = rootRef.current;
          if (
            !currentEl ||
            !hasMoreRef.current ||
            disabledRef.current ||
            loadingRef.current ||
            failedRef.current
          ) {
            return;
          }
          const nextTop = currentEl.getBoundingClientRect().top;
          // 仅当本次加载确实新增了列表高度（哨兵向下推移）且仍处于阈值内时补检一次，防止静态布局下死循环
          if (nextTop > prevTop) {
            checkPositionRef.current?.();
          }
        });
      }
    }
  }, []);

  const checkPosition = useCallback(() => {
    const el = rootRef.current;
    if (
      !el ||
      !hasMoreRef.current ||
      disabledRef.current ||
      loadingRef.current ||
      failedRef.current
    ) {
      return;
    }

    const scrollParent = findScrollParent(el);
    const sentinelRect = el.getBoundingClientRect();
    const containerBottom = scrollParent
      ? scrollParent.getBoundingClientRect().bottom
      : window.innerHeight || document.documentElement.clientHeight;

    if (sentinelRect.top - containerBottom <= threshold) {
      void triggerLoad(false);
    }
  }, [threshold, triggerLoad]);

  checkPositionRef.current = checkPosition;

  useEffect(() => {
    const el = rootRef.current;
    if (!el || !hasMore || disabled) return;

    const scrollParent = findScrollParent(el);
    const scrollTarget: EventTarget = scrollParent ?? window;
    const onScroll = () => {
      checkPosition();
    };
    scrollTarget.addEventListener('scroll', onScroll, { passive: true });

    let observer: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      observer = new IntersectionObserver(
        (entries) => {
          if (entries.some((entry) => entry.isIntersecting)) {
            void triggerLoad(false);
          }
        },
        {
          root: scrollParent,
          rootMargin: `0px 0px ${Math.max(0, threshold)}px 0px`,
        },
      );
      observer.observe(el);
    }

    return () => {
      scrollTarget.removeEventListener('scroll', onScroll);
      observer?.disconnect();
    };
  }, [hasMore, disabled, threshold, checkPosition, triggerLoad]);

  const classes = ['leaf-m-infinite-scroll', className ?? ''].filter(Boolean).join(' ');

  return (
    <div
      ref={rootRef}
      className={classes}
      data-has-more={hasMore ? 'true' : undefined}
      data-disabled={disabled ? 'true' : undefined}
      data-loading={loading ? 'true' : undefined}
      data-failed={failed ? 'true' : undefined}
      style={style}
    >
      {children !== undefined ? (
        children
      ) : failed ? (
        <button
          type="button"
          className="leaf-m-infinite-scroll__retry"
          onClick={() => void triggerLoad(true)}
        >
          {errorText}
        </button>
      ) : loading ? (
        <div className="leaf-m-infinite-scroll__status" role="status" aria-live="polite">
          <Loader2 className="leaf-m-infinite-scroll__spinner" size={16} aria-hidden="true" />
          <span>{loadingText}</span>
        </div>
      ) : !hasMore ? (
        <div className="leaf-m-infinite-scroll__status">{noMoreText}</div>
      ) : null}
    </div>
  );
}
