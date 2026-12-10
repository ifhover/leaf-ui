import { useEffect } from 'react';

interface LockRecord {
  count: number;
  overflow: string;
}

const lockRegistry = new WeakMap<Element, LockRecord>();

/**
 * 基于引用计数的滚动锁定，确保多个浮层叠加打开时不会在单层关闭后提前解锁背景滚动。
 */
export function useBodyScrollLock(locked: boolean, container?: Element | null): void {
  useEffect(() => {
    if (!locked || typeof document === 'undefined') return;
    const target =
      container && container !== document.documentElement
        ? container
        : (document.body ?? document.documentElement);
    if (!(target instanceof HTMLElement)) return;

    const existing = lockRegistry.get(target);
    if (existing) {
      existing.count += 1;
    } else {
      lockRegistry.set(target, {
        count: 1,
        overflow: target.style.overflow,
      });
      target.style.overflow = 'hidden';
    }

    return () => {
      const record = lockRegistry.get(target);
      if (!record) return;
      record.count -= 1;
      if (record.count <= 0) {
        target.style.overflow = record.overflow;
        lockRegistry.delete(target);
      }
    };
  }, [locked, container]);
}
