import { X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { FeedbackIcon } from '../alert/alert';
import { useComponentProps } from '../config-provider/component-defaults';
import { ConfigContext, useLeafConfig } from '../config-provider/context';
import { leafDensityVariables } from '../density';
import { normalizeFeedbackType } from '../shared/feedback';
import { inertProps } from '../shared/inert';
import { useContentTransition, usePresence } from '../shared/presence';
import { ScopedPortal } from '../shared/scoped-portal';
import { leafThemeVariables } from '../theme';
import type { NotificationEntry, NotificationOptions } from './store';

export type { NotificationProviderProps } from './provider';
export { NotificationProvider, NotificationScope, useNotification } from './provider';
export type { NotificationApi, NotificationOptions } from './store';

export interface NotificationProps extends Omit<NotificationOptions, 'key'> {
  open: boolean;
  afterClose?: () => void;
}

export function Notification(rawProps: NotificationProps) {
  const { open, afterClose, onClose, ...options } = useComponentProps('Notification', rawProps);
  return (
    <ScopedPortal>
      <div
        className={`leaf-notification-region leaf-notification-region--${options.placement ?? 'top-right'}`}
      >
        <NotificationItem
          entry={{ ...options, key: 'single', open, revision: 0 }}
          close={() => onClose?.()}
          remove={() => afterClose?.()}
        />
      </div>
    </ScopedPortal>
  );
}

export function NotificationItem({
  entry,
  close,
  remove,
}: {
  entry: NotificationEntry;
  close: () => void;
  remove: () => void;
}) {
  const inherited = useLeafConfig();
  const config = entry.config ?? inherited;
  const ref = useRef<HTMLDivElement>(null);
  const icon = useRef<HTMLSpanElement>(null);
  const present = usePresence(entry.open, ref);
  const type = normalizeFeedbackType(entry.type ?? 'info');
  useContentTransition(icon, `${entry.open}:${type}`);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const duration = entry.duration ?? 4.5;
  const remaining = useRef(duration * 1000);
  const cycle = useRef({ open: entry.open, revision: entry.revision, duration });
  useEffect(() => {
    if (
      cycle.current.revision !== entry.revision ||
      cycle.current.duration !== duration ||
      (entry.open && !cycle.current.open)
    )
      remaining.current = duration * 1000;
    cycle.current = { open: entry.open, revision: entry.revision, duration };
    if (!entry.open || hover || focus || duration <= 0) return;
    const started = Date.now();
    const timer = setTimeout(close, remaining.current);
    return () => {
      clearTimeout(timer);
      remaining.current = Math.max(0, remaining.current - (Date.now() - started));
    };
  }, [entry.open, entry.revision, duration, hover, focus, close]);
  const previous = useRef(present);
  useEffect(() => {
    if (previous.current && !present) remove();
    previous.current = present;
  }, [present, remove]);
  if (!present) return null;
  return (
    <ConfigContext.Provider value={config}>
      <div
        ref={ref}
        className="leaf-notification-slot"
        data-state={entry.open ? 'open' : 'closing'}
        data-leaf-theme={config.theme.appearance}
        dir={config.direction}
        lang={config.locale}
        style={
          entry.config
            ? {
                ...leafDensityVariables(config.density),
                ...leafThemeVariables(config.theme),
              }
            : undefined
        }
        {...inertProps(!entry.open)}
        aria-hidden={!entry.open || undefined}
      >
        <div className="leaf-notification-slot__content">
          {/* biome-ignore lint/a11y/noStaticElementInteractions: Pause auto-dismiss while reading or interacting with the notification. */}
          <div
            className={`leaf-notification leaf-notification--${type}`}
            role={type === 'danger' || type === 'warning' ? 'alert' : 'status'}
            onPointerEnter={() => setHover(true)}
            onPointerLeave={() => setHover(false)}
            onFocus={() => setFocus(true)}
            onBlur={(event) => {
              if (!event.currentTarget.contains(event.relatedTarget)) setFocus(false);
            }}
          >
            <span ref={icon} className="leaf-notification__icon" aria-hidden="true">
              {entry.icon ?? <FeedbackIcon type={type} />}
            </span>
            <div className="leaf-notification__body">
              <div className="leaf-notification__header">
                <div className="leaf-notification__title">{entry.title}</div>
                {entry.closable !== false && (
                  <button
                    type="button"
                    className="leaf-notification__close"
                    aria-label={config.messages.common.close}
                    onClick={close}
                  >
                    <X size={16} aria-hidden="true" />
                  </button>
                )}
              </div>
              {entry.description && (
                <div className="leaf-notification__description">{entry.description}</div>
              )}
              {entry.actions && <div className="leaf-notification__actions">{entry.actions}</div>}
            </div>
          </div>
        </div>
      </div>
    </ConfigContext.Provider>
  );
}
