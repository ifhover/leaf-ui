import { ComponentDefaultsContext } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { ScopedPortal } from '../shared/scoped-portal';
import { MessageItem } from './item';
import type { MessageEntry, MessageStore } from './store';

export default function MessageHostRenderer({
  store,
  entries,
}: {
  store: MessageStore;
  entries: readonly MessageEntry[];
}) {
  const config = useLeafConfig();
  const zIndex = Math.max(
    ...entries.map(
      (entry) =>
        entry.config?.theme.tokens?.messageZIndex ?? config.theme.tokens?.messageZIndex ?? 1200,
    ),
  );
  return (
    <ScopedPortal>
      <div className="leaf-message-region" style={{ zIndex }}>
        {entries.map((entry) => (
          <ComponentDefaultsContext.Provider key={entry.key} value={entry.components ?? {}}>
            <MessageItem
              entry={entry}
              close={() => store.close(entry.key)}
              remove={() => store.remove(entry.key)}
            />
          </ComponentDefaultsContext.Provider>
        ))}
      </div>
    </ScopedPortal>
  );
}
