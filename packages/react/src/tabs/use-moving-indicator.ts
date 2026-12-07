import { type RefObject, useEffect, useLayoutEffect, useRef } from 'react';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

/** A single selection surface follows the actual item geometry, including RTL scroll offsets. */
export function useMovingIndicator(
  container: RefObject<HTMLElement | null>,
  indicator: RefObject<HTMLElement | null>,
  selector: string,
  selection: unknown,
  enabled = true,
) {
  const previous = useRef<HTMLElement | null>(null);
  const refresh = useRef<(animate: boolean) => void>(() => {});
  useBrowserLayoutEffect(() => {
    const host = container.current;
    const marker = indicator.current;
    if (!enabled || !host || !marker) return;
    let frame = 0;
    const measure = (animate: boolean) => {
      const active = host.querySelector<HTMLElement>(selector);
      if (!active || active.closest('[inert],[hidden]')) {
        marker.dataset.visible = 'false';
        previous.current = null;
        return;
      }
      const bounds = host.getBoundingClientRect();
      const item = active.getBoundingClientRect();
      const scaleX =
        host.offsetWidth && Math.abs(bounds.width - host.offsetWidth) > 1
          ? bounds.width / host.offsetWidth
          : 1;
      const scaleY =
        host.offsetHeight && Math.abs(bounds.height - host.offsetHeight) > 1
          ? bounds.height / host.offsetHeight
          : 1;
      const geometry = {
        '--leaf-indicator-x': `${(item.left - bounds.left) / (scaleX || 1) + host.scrollLeft - host.clientLeft}px`,
        '--leaf-indicator-y': `${(item.top - bounds.top) / (scaleY || 1) + host.scrollTop - host.clientTop}px`,
        '--leaf-indicator-width': `${item.width / (scaleX || 1)}px`,
        '--leaf-indicator-height': `${item.height / (scaleY || 1)}px`,
      };
      if (
        marker.dataset.visible === 'true' &&
        Object.entries(geometry).every(
          ([key, value]) => marker.style.getPropertyValue(key) === value,
        )
      )
        return;
      marker.dataset.animate = String(animate && previous.current !== null);
      for (const [key, value] of Object.entries(geometry)) marker.style.setProperty(key, value);
      marker.dataset.visible = String(item.width > 0 && item.height > 0);
      previous.current = active;
    };
    refresh.current = measure;
    const scheduleMeasure = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        measure(false);
      });
    };
    const scheduleSync = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        for (const node of host.querySelectorAll<HTMLElement>('[data-leaf-indicator-item]'))
          observer?.observe(node);
        measure(false);
      });
    };
    const observer =
      typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(scheduleMeasure);
    observer?.observe(host);
    for (const node of host.querySelectorAll<HTMLElement>('[data-leaf-indicator-item]'))
      observer?.observe(node);
    const mutation =
      typeof MutationObserver === 'undefined'
        ? null
        : new MutationObserver((records) => {
            if (!records.some((record) => record.target !== marker)) return;
            if (records.some((record) => record.type === 'childList')) scheduleSync();
            else scheduleMeasure();
          });
    mutation?.observe(host, {
      childList: true,
      subtree: true,
      characterData: true,
      attributes: true,
      attributeFilter: ['inert', 'hidden'],
    });
    // 监听祖先与 ShadowRoot 宿主的 inert/hidden 变化，解除遮蔽后恢复指示条测量
    const ancestorObserver =
      typeof MutationObserver === 'undefined' ? null : new MutationObserver(scheduleMeasure);
    for (
      let current: Node | null = host.parentNode;
      current;
      current =
        current.parentNode ??
        (typeof ShadowRoot !== 'undefined' && current instanceof ShadowRoot ? current.host : null)
    ) {
      if (typeof Element !== 'undefined' && current instanceof Element) {
        ancestorObserver?.observe(current, {
          attributes: true,
          attributeFilter: ['inert', 'hidden'],
        });
      }
    }
    host.addEventListener('scroll', scheduleMeasure, { passive: true });
    window.addEventListener('resize', scheduleMeasure);
    measure(false);
    // Font loading can change intrinsic widths without a viewport resize.
    document.fonts?.addEventListener('loadingdone', scheduleMeasure);
    return () => {
      cancelAnimationFrame(frame);
      observer?.disconnect();
      mutation?.disconnect();
      ancestorObserver?.disconnect();
      host.removeEventListener('scroll', scheduleMeasure);
      window.removeEventListener('resize', scheduleMeasure);
      document.fonts?.removeEventListener('loadingdone', scheduleMeasure);
      refresh.current = () => {};
    };
  }, [container, indicator, selector, enabled]);
  useBrowserLayoutEffect(() => refresh.current(true), [selection]);
}
