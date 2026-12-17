import { useEffect, useState } from 'react';

export interface LazyModuleHook<T> {
  (enabled: boolean): T | null;
  preload: () => Promise<T | null>;
}

/** 按需动态加载扩展能力模块，仅在对应功能启用时触发异步导入，避免首屏打包未使用的三方引擎。 */
export function createLazyModule<T>(load: () => Promise<T>): LazyModuleHook<T> {
  let cached: T | null = null;
  let pending: Promise<T | null> | null = null;

  const preload = () => {
    if (cached) return Promise.resolve(cached);
    if (pending) return pending;
    pending = load()
      .then((module) => {
        cached = module;
        return module;
      })
      .catch(() => null)
      .finally(() => {
        pending = null;
      });
    return pending;
  };

  const useLazyModule = ((enabled: boolean): T | null => {
    const [loaded, setLoaded] = useState<T | null>(() => (enabled ? cached : null));
    useEffect(() => {
      if (!enabled) return;
      if (cached) {
        setLoaded((previous) => (previous === cached ? previous : cached));
        return;
      }
      let cancelled = false;
      void preload().then((module) => {
        if (!cancelled && module) setLoaded(() => module);
      });
      return () => {
        cancelled = true;
      };
    }, [enabled]);
    return enabled ? (loaded ?? cached) : null;
  }) as LazyModuleHook<T>;

  useLazyModule.preload = preload;
  return useLazyModule;
}
