import { type ReactNode, useContext, useState, useSyncExternalStore } from 'react';
import { createLazyModule } from '../shared/lazy-module';
import { createMessageStore, emptyMessages, MessageContext, type MessageStore } from './store';

const useMessageHostModule = createLazyModule(() => import('./host'));

export function preloadMessageHost() {
  void useMessageHostModule.preload();
}

export interface MessageProviderProps {
  children?: ReactNode;
}

/** Use a separate message queue when an application has no ConfigProvider or needs isolation. */
export function MessageProvider({ children }: MessageProviderProps) {
  const [store] = useState(createMessageStore);
  return (
    <MessageContext.Provider value={store}>
      <MessageHost store={store} />
      {children}
    </MessageContext.Provider>
  );
}

/** Nested ConfigProviders keep the application queue and supply per-message settings. */
export function MessageScope({ children }: MessageProviderProps) {
  const store = useContext(MessageContext);
  return store ? children : <MessageProvider>{children}</MessageProvider>;
}

export function MessageHost({ store }: { store: MessageStore }) {
  const entries = useSyncExternalStore(store.subscribe, store.getSnapshot, () => emptyMessages);
  const hostModule = useMessageHostModule(entries.length > 0);
  if (!entries.length || !hostModule) return null;
  const Renderer = hostModule.default;
  return <Renderer store={store} entries={entries} />;
}
