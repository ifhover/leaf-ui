import { type ReactNode, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { useLeafConfig } from '../config-provider/context';
import type { LeafThemeStyle } from '../theme';
import { composedParent, inheritedAttribute } from './dom';
import { readThemeVariables, shallowEqualThemeStyle } from './theme-variables';

/** Transfer inherited variables into a portal without moving the React context. */
export function ScopedPortal({
  children,
  container,
}: {
  children: ReactNode;
  container?: Element | DocumentFragment | (() => Element | DocumentFragment);
}) {
  const config = useLeafConfig();
  const anchor = useRef<HTMLSpanElement>(null);
  const [portalState, setPortalState] = useState<{ style: LeafThemeStyle; theme?: string }>();
  useEffect(() => {
    const node = anchor.current;
    if (!node) return;
    const sync = () => {
      // Read the owning element; hidden markers can omit inherited custom
      // properties from computed-style enumeration in Firefox.
      const source = composedParent(node) ?? node;
      const nextStyle = readThemeVariables(source, { scopeOnly: true });
      const nextTheme = inheritedAttribute(source, 'data-leaf-theme');
      setPortalState((previous) =>
        previous &&
        previous.theme === nextTheme &&
        shallowEqualThemeStyle(previous.style, nextStyle)
          ? previous
          : { style: nextStyle, theme: nextTheme },
      );
    };
    sync();
    let disposed = false;
    let syncQueued = false;
    const scheduleSync = () => {
      if (syncQueued || disposed) return;
      syncQueued = true;
      queueMicrotask(() => {
        syncQueued = false;
        if (!disposed) sync();
      });
    };
    const observer = new MutationObserver(scheduleSync);
    let parent: HTMLElement | null = node;
    while (parent) {
      observer.observe(parent, {
        attributes: true,
        attributeFilter: [
          'style',
          'class',
          'data-leaf-theme',
          'data-leaf-density',
          'data-leaf-motion',
          'dir',
        ],
      });
      parent = composedParent(parent);
    }
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, []);
  const portalTheme = config.theme.appearance ?? portalState?.theme;
  return (
    <>
      <span ref={anchor} hidden />
      {portalState &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="leaf-portal-scope"
            lang={config.locale}
            dir={config.direction}
            data-leaf-theme={portalTheme}
            data-leaf-density={config.density}
            data-leaf-motion={
              config.theme.motion === undefined ? undefined : config.theme.motion ? 'on' : 'off'
            }
            style={portalState.style}
          >
            {children}
          </div>,
          (typeof container === 'function' ? container() : container) ??
            config.getPopupContainer?.() ??
            document.body,
        )}
    </>
  );
}
