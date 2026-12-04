import {
  autoUpdate,
  flip,
  type Middleware,
  type OffsetOptions,
  offset,
  type Placement,
  shift,
  size,
  useFloating,
} from '@floating-ui/react-dom';
import {
  type CSSProperties,
  createContext,
  type HTMLAttributes,
  type FocusEvent as ReactFocusEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';
import { tabbable } from 'tabbable';
import { useLeafConfig } from '../config-provider/context';
import { ScrollbarControl } from '../scrollbar/scrollbar';
import type { LeafThemeStyle } from '../theme';
import { composedEventTarget, composedParent, deepActiveElement, inheritedAttribute } from './dom';
import { assignRef } from './field';
import { inertProps } from './inert';
import { OverlayOwner } from './overlay-owner';
import { usePresence } from './presence';
import {
  isContainerPrivateVariable,
  readThemeVariables,
  shallowEqualThemeStyle,
} from './theme-variables';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;
const PopupParent = createContext<string | undefined>(undefined);
const popupNodes = new Map<string, HTMLElement>();
const dismissStack: RefObject<HTMLElement | null>[] = [];
function insidePopup(target: Node, panel: HTMLElement | null) {
  if (!panel) return false;
  const boundary = panel.closest<HTMLElement>('[data-leaf-popup]') ?? panel;
  if (boundary.contains(target)) return true;
  let popup = target instanceof Element ? target.closest<HTMLElement>('[data-leaf-popup]') : null;
  const visited = new Set<string>();
  while (popup?.dataset.leafPopupParent) {
    const parent = popup.dataset.leafPopupParent;
    if (visited.has(parent)) break;
    visited.add(parent);
    popup = popupNodes.get(parent) ?? null;
    if (popup === boundary) return true;
  }
  return false;
}

/** Close disabled fields immediately and report each open-state change once. */
export function usePopupState(
  disabled?: boolean,
  onOpenChange?: (open: boolean) => void,
  controlledOpen?: boolean,
  defaultOpen = false,
) {
  const [internalOpen, setRequestedOpen] = useState(defaultOpen);
  const requestedOpen = controlledOpen ?? internalOpen;
  const requestedRef = useRef(requestedOpen);
  requestedRef.current = requestedOpen;
  const open = requestedOpen && !disabled;
  const setOpen = useCallback(
    (next: boolean) => {
      if (next === requestedRef.current || (next && disabled)) return;
      requestedRef.current = next;
      if (controlledOpen === undefined) setRequestedOpen(next);
      onOpenChange?.(next);
    },
    [disabled, onOpenChange, controlledOpen],
  );
  useEffect(() => {
    if (disabled && requestedOpen) setOpen(false);
  }, [disabled, requestedOpen, setOpen]);
  return [open, setOpen] as const;
}

export interface PopupOptions {
  popupPlacement?: Placement;
  popupClassName?: string;
  popupStyle?: CSSProperties;
  popupRender?: (content: React.ReactNode) => React.ReactNode;
  getPopupContainer?: () => Element | DocumentFragment;
}
interface FloatingPanelProps extends HTMLAttributes<HTMLDivElement> {
  open: boolean;
  triggerRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  arrow?: boolean;
  matchWidth?: boolean;
  width?: CSSProperties['width'];
  minWidth?: CSSProperties['minWidth'] | 'trigger';
  maxWidth?: CSSProperties['maxWidth'];
  maxHeight?: CSSProperties['maxHeight'];
  placement?: Placement;
  popupOffset?: OffsetOptions;
  sideFallback?: boolean;
  resetSurfaceGeometry?: boolean;
  container?: Element | DocumentFragment | (() => Element | DocumentFragment);
  render?: (content: React.ReactNode) => React.ReactNode;
  position?: { x: number; y: number };
}

function createArrowMiddleware(enabled: boolean): Middleware {
  return {
    name: 'leafArrow',
    fn({ x, y, placement, rects, elements }) {
      if (!enabled) return {};
      const side = placement.split('-')[0];
      const horizontal = side === 'top' || side === 'bottom';
      const floatSize = horizontal ? rects.floating.width : rects.floating.height;
      if (floatSize <= 0) return {};

      const computed =
        typeof getComputedStyle === 'function' ? getComputedStyle(elements.floating) : null;
      const borderStart =
        Number.parseFloat(computed?.[horizontal ? 'borderLeftWidth' : 'borderTopWidth'] ?? '') || 0;
      const borderEnd =
        Number.parseFloat(
          computed?.[horizontal ? 'borderRightWidth' : 'borderBottomWidth'] ?? '',
        ) || 0;
      const innerSize = floatSize - borderStart - borderEnd;
      if (innerSize <= 0) return {};

      const refStart = horizontal ? rects.reference.x : rects.reference.y;
      const refSize = horizontal ? rects.reference.width : rects.reference.height;
      const floatStart = horizontal ? x : y;
      const overlapStart = Math.max(refStart, floatStart);
      const overlapEnd = Math.min(refStart + refSize, floatStart + floatSize);
      // 对齐触发元素与浮层重合区的中点；未重叠时按触发元素中心向靠近一侧夹紧。
      const target =
        overlapStart <= overlapEnd ? (overlapStart + overlapEnd) / 2 : refStart + refSize / 2;
      const rawCenter = target - floatStart - borderStart;

      // 依贴边两侧圆角与箭头半宽限定活动区间，避免箭头跨越面板圆角弧段。
      const radiusStartKey =
        side === 'top'
          ? 'borderBottomLeftRadius'
          : side === 'bottom'
            ? 'borderTopLeftRadius'
            : side === 'left'
              ? 'borderTopRightRadius'
              : 'borderTopLeftRadius';
      const radiusEndKey =
        side === 'top'
          ? 'borderBottomRightRadius'
          : side === 'bottom'
            ? 'borderTopRightRadius'
            : side === 'left'
              ? 'borderBottomRightRadius'
              : 'borderBottomLeftRadius';
      const radiusStart = Number.parseFloat(computed?.[radiusStartKey] ?? '') || 0;
      const radiusEnd = Number.parseFloat(computed?.[radiusEndKey] ?? '') || 0;
      const arrowSize =
        Number.parseFloat(computed?.getPropertyValue('--leaf-floating-arrow-size') ?? '') || 10;
      const arrowHalf = Math.round(arrowSize * Math.SQRT1_2);
      const min = Math.max(0, radiusStart - borderStart) + arrowHalf;
      const max = innerSize - (Math.max(0, radiusEnd - borderEnd) + arrowHalf);
      const clamped = min <= max ? Math.min(Math.max(rawCenter, min), max) : innerSize / 2;
      return horizontal ? { data: { x: clamped } } : { data: { y: clamped } };
    },
  };
}

/** Position a lazily mounted portal, preserving the trigger's scoped theme. */
export function FloatingPanel({
  open,
  triggerRef,
  panelRef,
  arrow,
  matchWidth,
  width,
  minWidth,
  maxWidth,
  maxHeight,
  placement = 'bottom-start',
  popupOffset = 6,
  sideFallback = false,
  resetSurfaceGeometry = false,
  container,
  render,
  position,
  style,
  children,
  ...props
}: FloatingPanelProps) {
  const popupId = useId();
  const parentPopup = useContext(PopupParent);
  const config = useLeafConfig();
  const owner = useContext(OverlayOwner);
  const floatingRef = useRef<HTMLDivElement>(null);
  const present = usePresence(open, floatingRef);
  const [theme, setTheme] = useState<LeafThemeStyle>({});
  const [inheritedMotion, setInheritedMotion] = useState<string>();
  const [inheritedTheme, setInheritedTheme] = useState<string>();
  const openRef = useRef(open);
  openRef.current = open;
  const previousPosition = useRef<CSSProperties>({});
  const previousArrowStyle = useRef<LeafThemeStyle>({});
  const closingContent = useRef(children);
  const referenceElement = triggerRef.current;
  const hasArrow = arrow ?? (props as { 'data-arrow'?: unknown })['data-arrow'] === 'true';
  const arrowMiddleware = useMemo(() => createArrowMiddleware(hasArrow), [hasArrow]);
  const middleware = useMemo(
    () => [
      offset(popupOffset, [popupOffset]),
      flip({ padding: 12, fallbackAxisSideDirection: sideFallback ? 'end' : 'none' }),
      shift({ padding: 12 }),
      size(
        {
          padding: 12,
          apply({ availableHeight, availableWidth, rects, elements }) {
            if (!openRef.current) return;
            const length = (value: string | number) =>
              typeof value === 'number' ? `${value}px` : value;
            const widthMaximum = maxWidth ?? style?.maxWidth;
            const heightMaximum = maxHeight ?? style?.maxHeight;
            const viewportWidth = `${Math.max(0, availableWidth)}px`;
            const viewportHeight = `${Math.max(0, availableHeight)}px`;
            const widthLimit =
              widthMaximum === undefined
                ? viewportWidth
                : `min(${length(widthMaximum)}, ${viewportWidth})`;
            Object.assign(elements.floating.style, {
              maxHeight:
                heightMaximum === undefined
                  ? viewportHeight
                  : `min(${length(heightMaximum)}, ${viewportHeight})`,
              maxWidth: widthLimit,
              width: matchWidth
                ? `${Math.min(rects.reference.width, availableWidth)}px`
                : length(width ?? style?.width ?? ''),
              minWidth:
                minWidth === 'trigger'
                  ? `min(${rects.reference.width}px, ${widthLimit})`
                  : length(minWidth ?? style?.minWidth ?? ''),
            });
          },
        },
        [
          matchWidth,
          width,
          minWidth,
          maxWidth,
          maxHeight,
          style?.width,
          style?.minWidth,
          style?.maxWidth,
          style?.maxHeight,
        ],
      ),
      arrowMiddleware,
    ],
    [
      popupOffset,
      sideFallback,
      matchWidth,
      width,
      minWidth,
      maxWidth,
      maxHeight,
      style?.width,
      style?.minWidth,
      style?.maxWidth,
      style?.maxHeight,
      arrowMiddleware,
    ],
  );
  if (open) closingContent.current = children;
  const {
    refs,
    floatingStyles,
    isPositioned,
    update,
    placement: resolvedPlacement,
    middlewareData,
  } = useFloating({
    open,
    placement,
    strategy: 'fixed',
    // Keep viewport positioning outside the popup's local scale/translate motion.
    transform: false,
    whileElementsMounted: (reference, floating, update) =>
      autoUpdate(reference, floating, () => {
        if (openRef.current) update();
      }),
    middleware,
  });
  const arrowData = middlewareData.leafArrow as { x?: number; y?: number } | undefined;
  const arrowStyle: LeafThemeStyle = {};
  if (typeof arrowData?.x === 'number') {
    arrowStyle['--leaf-floating-arrow-x'] = `${arrowData.x}px`;
  }
  if (typeof arrowData?.y === 'number') {
    arrowStyle['--leaf-floating-arrow-y'] = `${arrowData.y}px`;
  }
  if (open) {
    previousPosition.current = floatingStyles;
    previousArrowStyle.current = arrowStyle;
  }
  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      if (node) popupNodes.set(popupId, node);
      else popupNodes.delete(popupId);
      assignRef(floatingRef, node);
      refs.setFloating(node);
    },
    [refs.setFloating, popupId],
  );
  const setViewportRef = useCallback(
    (node: HTMLDivElement | null) => assignRef(panelRef, node),
    [panelRef],
  );

  useBrowserLayoutEffect(() => {
    const trigger = referenceElement ?? triggerRef.current;
    if (!trigger || !present) return;
    refs.setReference(
      position
        ? {
            getBoundingClientRect: () => ({
              x: position.x,
              y: position.y,
              top: position.y,
              bottom: position.y,
              left: position.x,
              right: position.x,
              width: 0,
              height: 0,
            }),
          }
        : trigger,
    );
    const syncTheme = () => {
      setInheritedMotion(inheritedAttribute(trigger, 'data-leaf-motion'));
      setInheritedTheme(inheritedAttribute(trigger, 'data-leaf-theme'));
      const variables = readThemeVariables(trigger);
      for (const key of Object.keys(variables)) {
        if (isContainerPrivateVariable(key)) {
          delete variables[key as `--leaf-${string}`];
          continue;
        }
        if (
          resetSurfaceGeometry &&
          (/^--leaf-surface-(?:radius$|border$|padding(?:-|$)|inner-)/.test(key) ||
            key === '--leaf-floating-option-radius')
        ) {
          // Popups solve their own corners, not the enclosing card/field's inset
          // geometry. Keep scoped component theme inputs and paint/shadows.
          delete variables[key as `--leaf-${string}`];
        }
      }
      setTheme((previous) => (shallowEqualThemeStyle(previous, variables) ? previous : variables));
    };
    syncTheme();
    let disposed = false;
    let syncQueued = false;
    const scheduleSync = () => {
      if (syncQueued || disposed) return;
      syncQueued = true;
      queueMicrotask(() => {
        syncQueued = false;
        if (!disposed) syncTheme();
      });
    };
    const observer = new MutationObserver(scheduleSync);
    let ancestor: HTMLElement | null = trigger;
    while (ancestor) {
      observer.observe(ancestor, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-leaf-theme', 'data-leaf-motion', 'dir'],
      });
      ancestor = composedParent(ancestor);
    }
    return () => {
      disposed = true;
      observer.disconnect();
    };
  }, [triggerRef, referenceElement, refs.setReference, present, position, resetSurfaceGeometry]);

  useBrowserLayoutEffect(() => {
    // A quick reopen can reuse the exit-presence node without remounting autoUpdate.
    if (open && present) void update();
  }, [open, present, update]);

  if (!present || typeof document === 'undefined') return null;
  const viewportProps: HTMLAttributes<HTMLDivElement> = {};
  const rootProps = { ...props };
  for (const key of Object.keys(rootProps)) {
    if (key === 'id' || key === 'role' || key === 'tabIndex' || key.startsWith('aria-')) {
      Object.assign(viewportProps, { [key]: rootProps[key as keyof typeof rootProps] });
      delete rootProps[key as keyof typeof rootProps];
    }
  }
  return createPortal(
    <PopupParent.Provider value={popupId}>
      <ScrollbarControl
        {...rootProps}
        ref={setViewportRef}
        rootRef={setPanelRef}
        viewportProps={viewportProps}
        viewportClassName="leaf-floating__viewport"
        role={props.role ?? 'presentation'}
        tabIndex={props.tabIndex ?? -1}
        scrollbarTabIndex={-1}
        data-leaf-owner={owner}
        data-leaf-popup={popupId}
        data-leaf-popup-parent={parentPopup}
        data-leaf-theme={config.theme.appearance ?? inheritedTheme}
        data-leaf-motion={config.theme.motion === false ? 'off' : inheritedMotion}
        data-side={resolvedPlacement.split('-')[0]}
        data-align={resolvedPlacement.split('-')[1] ?? 'center'}
        data-arrow={
          arrow === undefined
            ? (props as { 'data-arrow'?: string })['data-arrow']
            : arrow
              ? 'true'
              : 'false'
        }
        dir={props.dir ?? theme.direction ?? config.direction}
        lang={props.lang ?? config.locale}
        data-state={open ? 'open' : 'closing'}
        data-positioned={isPositioned || !open}
        aria-hidden={!open || undefined}
        {...inertProps(!open)}
        style={{
          ...theme,
          ...(open ? arrowStyle : previousArrowStyle.current),
          ...style,
          ...(open ? floatingStyles : previousPosition.current),
        }}
      >
        {render
          ? render(open ? children : closingContent.current)
          : open
            ? children
            : closingContent.current}
      </ScrollbarControl>
    </PopupParent.Provider>,
    (typeof container === 'function' ? container() : container) ??
      config.getPopupContainer?.() ??
      document.body,
  );
}

/** Close a custom floating panel when focus leaves it or Escape is pressed. */
export function useFloatingDismiss(
  open: boolean,
  onClose: (reason?: 'escape' | 'outside' | 'focus' | 'tab') => void,
  triggerRef: RefObject<HTMLElement | null>,
  panelRef: RefObject<HTMLElement | null>,
  boundaryRef: RefObject<HTMLElement | null> = triggerRef,
) {
  const closeRef = useRef(onClose);
  closeRef.current = onClose;
  useEffect(() => {
    if (!open) {
      return;
    }
    dismissStack.push(panelRef);

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.composedPath()[0] ?? event.target;
      if (!(target instanceof Node)) {
        return;
      }
      const label = target instanceof Element ? target.closest('label') : null;
      const labelledControl = label?.control;
      if (
        boundaryRef.current?.contains(target) ||
        insidePopup(target, panelRef.current) ||
        (labelledControl && boundaryRef.current?.contains(labelledControl))
      ) {
        return;
      }
      closeRef.current('outside');
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || dismissStack.at(-1) !== panelRef) return;
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        closeRef.current('escape');
        triggerRef.current?.focus();
      } else if (event.key === 'Tab') {
        const panel = panelRef.current;
        const trigger = triggerRef.current;
        const active = deepActiveElement();
        if (!panel || !trigger || !panel.contains(active)) return;
        const items = tabbable(panel, {
          getShadowRoot: (element) => element.shadowRoot ?? undefined,
        });
        const index = active instanceof HTMLElement ? items.indexOf(active) : -1;
        const leaving = event.shiftKey ? index <= 0 : index === items.length - 1;
        if (!leaving) return;
        event.preventDefault();
        closeRef.current('tab');
        if (event.shiftKey) trigger.focus();
        else {
          const pageItems = tabbable(document.body, {
            getShadowRoot: (element) => element.shadowRoot ?? undefined,
          }).filter((item) => !panel.contains(item));
          const triggerIndex = pageItems.indexOf(trigger);
          (pageItems[triggerIndex + 1] ?? trigger).focus();
        }
      }
    };

    const handleFocus = (event: FocusEvent) => {
      const target = composedEventTarget(event);
      if (
        target instanceof Node &&
        !boundaryRef.current?.contains(target) &&
        !insidePopup(target, panelRef.current)
      )
        closeRef.current('focus');
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown, true);
    document.addEventListener('focusin', handleFocus);
    return () => {
      const index = dismissStack.indexOf(panelRef);
      if (index >= 0) dismissStack.splice(index, 1);
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown, true);
      document.removeEventListener('focusin', handleFocus);
    };
  }, [open, panelRef, triggerRef, boundaryRef]);
}

/** Keep keyboard-highlighted options visible without animated scrolling. */
export function useActiveOption(
  open: boolean,
  optionId: string | undefined,
  panelRef?: RefObject<HTMLElement | null>,
) {
  useEffect(() => {
    if (!open || !optionId) return;
    const root = panelRef?.current?.getRootNode();
    const scope = root instanceof ShadowRoot ? root : document;
    scope.getElementById(optionId)?.scrollIntoView?.({ block: 'nearest' });
  }, [open, optionId, panelRef]);
}

const MODIFIER_KEYS = new Set(['Shift', 'Control', 'Alt', 'Meta']);
const pointerModalities = new WeakMap<Document, boolean>();
const modalityRefs = new WeakMap<Document, number>();
const modalityCleanups = new WeakMap<Document, () => void>();

function markPointerModality(doc: Document | null | undefined) {
  if (doc) pointerModalities.set(doc, true);
}

function isPointerModality(doc: Document | null | undefined) {
  return doc ? (pointerModalities.get(doc) ?? false) : false;
}

// 按 Document 引用计数监听最近输入方式，区分指针点击聚焦与键盘聚焦
function subscribeModality(doc: Document) {
  const count = modalityRefs.get(doc) ?? 0;
  if (count === 0) {
    const onPointer = () => {
      pointerModalities.set(doc, true);
    };
    const onKey = (event: KeyboardEvent) => {
      if (!MODIFIER_KEYS.has(event.key)) pointerModalities.set(doc, false);
    };
    doc.addEventListener('pointerdown', onPointer, true);
    doc.addEventListener('mousedown', onPointer, true);
    doc.addEventListener('keydown', onKey, true);
    modalityCleanups.set(doc, () => {
      doc.removeEventListener('pointerdown', onPointer, true);
      doc.removeEventListener('mousedown', onPointer, true);
      doc.removeEventListener('keydown', onKey, true);
    });
  }
  modalityRefs.set(doc, count + 1);
  return () => {
    const next = (modalityRefs.get(doc) ?? 1) - 1;
    if (next <= 0) {
      modalityRefs.delete(doc);
      modalityCleanups.get(doc)?.();
      modalityCleanups.delete(doc);
      pointerModalities.delete(doc);
    } else {
      modalityRefs.set(doc, next);
    }
  };
}

export interface HoverFocusOptions {
  enabled?: boolean;
  inactive: boolean;
  open: boolean;
  change: (next: boolean) => void;
  enterDelay: number;
  leaveDelay: number;
  triggerRef: RefObject<HTMLElement | null>;
  panelRef: RefObject<HTMLElement | null>;
  keepPanelFocus?: boolean;
}

/** 管理悬停与键盘聚焦浮层的展开、延时收起及外部/Escape 关闭。 */
export function useHoverFocus({
  enabled = true,
  inactive,
  open,
  change,
  enterDelay,
  leaveDelay,
  triggerRef,
  panelRef,
  keepPanelFocus = false,
}: HoverFocusOptions) {
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const focused = useRef(false);
  const hovered = useRef(false);
  const changeRef = useRef(change);
  changeRef.current = change;

  const schedule = useCallback((next: boolean, delay: number) => {
    clearTimeout(timer.current);
    timer.current = setTimeout(() => changeRef.current(next), Math.max(0, delay));
  }, []);

  const dismiss = useCallback((reason?: 'escape' | 'outside' | 'focus' | 'tab') => {
    clearTimeout(timer.current);
    // Escape 或外部关闭后解除聚焦锁定，避免后续悬停移开时无法自动收起
    focused.current = false;
    if (reason === 'outside') hovered.current = false;
    changeRef.current(false);
  }, []);

  useFloatingDismiss(open, dismiss, triggerRef, panelRef);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!enabled || inactive) {
      clearTimeout(timer.current);
      focused.current = false;
      hovered.current = false;
    }
  }, [enabled, inactive]);

  useEffect(() => {
    if (!enabled || typeof document === 'undefined') return;
    return subscribeModality(triggerRef.current?.ownerDocument ?? document);
  }, [enabled, triggerRef]);

  const panelContains = (node: EventTarget | null) =>
    keepPanelFocus && node instanceof Node && Boolean(panelRef.current?.contains(node));

  return {
    onTriggerPointerEnter: (event: ReactPointerEvent<HTMLElement>) => {
      if (enabled && !inactive && !event.defaultPrevented && event.pointerType !== 'touch') {
        hovered.current = true;
        schedule(true, enterDelay);
      }
    },
    onTriggerPointerLeave: () => {
      hovered.current = false;
      if (enabled && !focused.current && !(keepPanelFocus && panelContains(deepActiveElement())))
        schedule(false, leaveDelay);
    },
    onTriggerPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      if (!enabled) return;
      markPointerModality(event.currentTarget.ownerDocument);
      focused.current = false;
    },
    onTriggerFocus: (event: ReactFocusEvent<HTMLElement>) => {
      if (
        enabled &&
        !inactive &&
        !event.defaultPrevented &&
        !isPointerModality(event.currentTarget.ownerDocument)
      ) {
        focused.current = true;
        clearTimeout(timer.current);
        changeRef.current(true);
      }
    },
    onTriggerBlur: (event: ReactFocusEvent<HTMLElement>) => {
      focused.current = false;
      if (enabled && !hovered.current && !panelContains(event.relatedTarget))
        schedule(false, leaveDelay);
    },
    onPanelPointerEnter: () => {
      if (!enabled) return;
      hovered.current = true;
      clearTimeout(timer.current);
    },
    onPanelPointerLeave: () => {
      hovered.current = false;
      if (enabled && !focused.current && !panelContains(deepActiveElement()))
        schedule(false, leaveDelay);
    },
  };
}
