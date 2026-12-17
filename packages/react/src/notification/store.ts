import { createContext, type ReactNode } from 'react';
import {
  type LeafComponentDefaults,
  mergeComponentProps,
} from '../config-provider/component-defaults';
import type { LeafConfig } from '../config-provider/context';
import type { FeedbackTypeInput } from '../shared/feedback';

export interface NotificationOptions {
  key?: string;
  title: ReactNode;
  description?: ReactNode;
  type?: FeedbackTypeInput;
  icon?: ReactNode;
  actions?: ReactNode;
  duration?: number;
  placement?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left';
  closable?: boolean;
  onClose?: () => void;
}
export interface NotificationApi {
  open: (options: NotificationOptions) => string;
  success: (options: Omit<NotificationOptions, 'type'>) => string;
  info: (options: Omit<NotificationOptions, 'type'>) => string;
  warning: (options: Omit<NotificationOptions, 'type'>) => string;
  danger: (options: Omit<NotificationOptions, 'type'>) => string;
  /** @deprecated Use danger. */
  error: (options: Omit<NotificationOptions, 'type'>) => string;
  close: (key?: string) => void;
}
export interface NotificationEntry extends NotificationOptions {
  key: string;
  open: boolean;
  revision: number;
  scope?: string;
  config?: LeafConfig;
  components?: LeafComponentDefaults;
}

export const emptyNotifications: readonly NotificationEntry[] = [];

export function createNotificationStore(maxCount: number) {
  let entries = emptyNotifications;
  let sequence = 0;
  const listeners = new Set<() => void>();
  const publish = (next: readonly NotificationEntry[]) => {
    entries = next;
    for (const listener of listeners) listener();
  };
  const close = (key?: string) => {
    const closing = entries.filter((item) => item.open && (key === undefined || item.key === key));
    if (!closing.length) return;
    publish(entries.map((item) => (closing.includes(item) ? { ...item, open: false } : item)));
    for (const item of closing) item.onClose?.();
  };
  return {
    getSnapshot: () => entries,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
        if (!listeners.size) entries = emptyNotifications;
      };
    },
    close,
    remove: (key: string) => publish(entries.filter((item) => item.key !== key || item.open)),
    update: (scope: string, config: LeafConfig, components?: LeafComponentDefaults) => {
      if (
        entries.some(
          (item) =>
            item.scope === scope && (item.config !== config || item.components !== components),
        )
      )
        publish(
          entries.map((item) => (item.scope === scope ? { ...item, config, components } : item)),
        );
    },
    api: (
      scope: string,
      getConfig: () => LeafConfig,
      getComponents: () => LeafComponentDefaults,
    ): NotificationApi => {
      const open = (rawOptions: NotificationOptions) => {
        const components = getComponents();
        const options = mergeComponentProps<NotificationOptions>(
          components.Notification,
          rawOptions,
        );
        const key = options.key ?? `leaf-notification-${++sequence}`;
        const existing = entries.find((item) => item.key === key);
        const entry: NotificationEntry = {
          ...options,
          key,
          scope,
          config: getConfig(),
          components,
          open: true,
          revision: (existing?.revision ?? 0) + 1,
        };
        publish(
          existing ? entries.map((item) => (item.key === key ? entry : item)) : [...entries, entry],
        );
        const active = entries.filter((item) => item.open);
        if (active.length > Math.max(1, maxCount))
          for (const item of active.slice(0, active.length - Math.max(1, maxCount)))
            close(item.key);
        return key;
      };
      return {
        open,
        close,
        success: (options) => open({ ...options, type: 'success' }),
        info: (options) => open({ ...options, type: 'info' }),
        warning: (options) => open({ ...options, type: 'warning' }),
        danger: (options) => open({ ...options, type: 'danger' }),
        error: (options) => open({ ...options, type: 'danger' }),
      };
    },
  };
}
export type NotificationStore = ReturnType<typeof createNotificationStore>;
export const NotificationContext = createContext<NotificationStore | null>(null);
