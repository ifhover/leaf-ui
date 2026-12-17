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
import {
  ComponentDefaultsContext,
  mergeComponentProps,
} from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { createLazyModule } from '../shared/lazy-module';
import type { ConfirmOptions } from './confirm';
import {
  type ConfirmApi,
  ConfirmContext,
  type ConfirmStore,
  createConfirmStore,
  emptyConfirmations,
} from './store';

const useConfirmHostModule = createLazyModule(() => import('./host'));

export interface ConfirmProviderProps {
  children?: ReactNode;
}
export function ConfirmProvider({ children }: ConfirmProviderProps) {
  const [store] = useState(createConfirmStore);
  return (
    <ConfirmContext.Provider value={store}>
      <ConfirmHost store={store} />
      {children}
    </ConfirmContext.Provider>
  );
}
export function ConfirmScope({ children }: ConfirmProviderProps) {
  return useContext(ConfirmContext) ? children : <ConfirmProvider>{children}</ConfirmProvider>;
}
function ConfirmHost({ store }: { store: ConfirmStore }) {
  const requests = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    () => emptyConfirmations,
  );
  const request = requests[0];
  const hostModule = useConfirmHostModule(Boolean(request));
  if (!request || !hostModule) return null;
  const Renderer = hostModule.default;
  return <Renderer store={store} request={request} />;
}
export function useConfirm(): ConfirmApi {
  const store = useContext(ConfirmContext);
  const config = useLeafConfig();
  const components = useContext(ComponentDefaultsContext);
  const currentComponents = useRef(components);
  currentComponents.current = components;
  const currentConfig = useRef(config);
  currentConfig.current = config;
  const active = useRef(true);
  const scope = useId();
  // 仅在使用 useConfirm 的区域预热弹窗宿主，避免仅挂载 ConfigProvider 时在首屏加载 Modal/Alert 样式与脚本。
  useEffect(() => {
    void useConfirmHostModule.preload();
  }, []);
  useEffect(
    () => store?.updateScope(scope, config, components),
    [store, scope, config, components],
  );
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
      store?.cancelScope(scope);
    };
  }, [store, scope]);
  const api = useMemo<ConfirmApi | undefined>(
    () =>
      store
        ? {
            confirm: (options) =>
              active.current
                ? store.confirm(
                    scope,
                    currentConfig.current,
                    mergeComponentProps<ConfirmOptions>(currentComponents.current.Confirm, options),
                    currentComponents.current,
                  )
                : Promise.resolve(false),
          }
        : undefined,
    [store, scope],
  );
  if (!api) throw new Error('useConfirm requires ConfigProvider or ConfirmProvider.');
  return api;
}
