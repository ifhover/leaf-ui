import {
  type ReactNode,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { ComponentDefaultsContext } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { createLazyModule } from '../shared/lazy-module';
import {
  createNotificationStore,
  emptyNotifications,
  type NotificationApi,
  NotificationContext,
  type NotificationStore,
} from './store';

const useNotificationHostModule = createLazyModule(() => import('./host'));

export interface NotificationProviderProps {
  children?: ReactNode;
  maxCount?: number;
}
export function NotificationProvider({ children, maxCount = 5 }: NotificationProviderProps) {
  const [store] = useState(() => createNotificationStore(maxCount));
  return (
    <NotificationContext.Provider value={store}>
      <NotificationHost store={store} />
      {children}
    </NotificationContext.Provider>
  );
}
export function NotificationScope({ children }: { children?: ReactNode }) {
  return useContext(NotificationContext) ? (
    children
  ) : (
    <NotificationProvider>{children}</NotificationProvider>
  );
}
function NotificationHost({ store }: { store: NotificationStore }) {
  const entries = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => emptyNotifications,
  );
  const hostModule = useNotificationHostModule(entries.length > 0);
  if (!entries.length || !hostModule) return null;
  const Renderer = hostModule.default;
  return <Renderer store={store} entries={entries} />;
}
export function useNotification(): NotificationApi {
  const store = useContext(NotificationContext);
  const config = useLeafConfig();
  const components = useContext(ComponentDefaultsContext);
  const latestComponents = useRef(components);
  latestComponents.current = components;
  const latest = useRef(config);
  latest.current = config;
  const scope = useId();
  // 仅在使用 useNotification 的区域预热通知宿主，避免仅挂载 ConfigProvider 时在首屏加载通知样式与图标。
  useEffect(() => {
    void useNotificationHostModule.preload();
  }, []);
  useEffect(() => store?.update(scope, config, components), [store, scope, config, components]);
  const api = useMemo(
    () =>
      store?.api(
        scope,
        () => latest.current,
        () => latestComponents.current,
      ),
    [store, scope],
  );
  if (!api) throw new Error('useNotification requires ConfigProvider or NotificationProvider.');
  return api;
}
