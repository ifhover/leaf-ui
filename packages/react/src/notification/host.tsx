import { ComponentDefaultsContext } from '../config-provider/component-defaults';
import { ScopedPortal } from '../shared/scoped-portal';
import { NotificationItem } from './notification';
import type { NotificationEntry, NotificationStore } from './store';

export default function NotificationHostRenderer({
  store,
  entries,
}: {
  store: NotificationStore;
  entries: readonly NotificationEntry[];
}) {
  return (
    <ScopedPortal>
      {(['top-right', 'top-left', 'bottom-right', 'bottom-left'] as const).map((placement) => (
        <div
          key={placement}
          className={`leaf-notification-region leaf-notification-region--${placement}`}
        >
          {entries
            .filter((entry) => (entry.placement ?? 'top-right') === placement)
            .map((entry) => (
              <ComponentDefaultsContext.Provider key={entry.key} value={entry.components ?? {}}>
                <NotificationItem
                  entry={entry}
                  close={() => store.close(entry.key)}
                  remove={() => store.remove(entry.key)}
                />
              </ComponentDefaultsContext.Provider>
            ))}
        </div>
      ))}
    </ScopedPortal>
  );
}
