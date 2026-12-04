import { ChevronDown } from 'lucide-react';
import {
  type CSSProperties,
  forwardRef,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  type Ref,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import type { DropdownItem } from '../dropdown';
import { DropdownControl as Dropdown } from '../dropdown/dropdown';
import { classes } from '../shared/classes';
import { inertProps } from '../shared/inert';
import { useControllable } from '../shared/use-controllable';
import { useText } from '../shared/use-text';
import { TooltipControl } from '../tooltip/tooltip';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface MenuGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title'> {
  title: ReactNode;
}

const MenuGroupControl = forwardRef<HTMLDivElement, MenuGroupProps>(function MenuGroupControl(
  { title, children, className, ...props },
  ref,
) {
  const titleId = useId();
  return (
    // biome-ignore lint/a11y/useSemanticElements: Menu groups and arbitrary sidebar content are not form fieldsets.
    <div
      role="group"
      aria-labelledby={props['aria-label'] !== undefined ? undefined : titleId}
      {...props}
      ref={ref}
      className={classes('leaf-menu__group', className)}
    >
      <div id={titleId} className="leaf-menu__group-label">
        {title}
      </div>
      {children}
    </div>
  );
});

export const MenuGroup = forwardRef<HTMLDivElement, MenuGroupProps>(
  function MenuGroup(rawProps, ref) {
    const props = useComponentProps('MenuGroup', rawProps);
    return (
      <MenuGroupControl
        {...props}
        ref={ref}
        className={classes('leaf-menu-group', props.className)}
      />
    );
  },
);

export interface MenuItem {
  key: string;
  label: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
  href?: string;
  disabled?: boolean;
  danger?: boolean;
  children?: readonly MenuItem[];
  type?: 'item' | 'group' | 'divider';
}
export interface MenuProps extends Omit<HTMLAttributes<HTMLElement>, 'onSelect'> {
  items: readonly MenuItem[];
  variant?: 'neutral' | 'raised' | 'primary';
  selectedKey?: string;
  defaultSelectedKey?: string;
  onSelect?: (key: string, item: MenuItem) => void;
  openKeys?: readonly string[];
  defaultOpenKeys?: readonly string[];
  onOpenChange?: (keys: string[]) => void;
  collapsed?: boolean;
  /** 嵌入侧栏等外层容器时移除独立背景、外内边距并撑满容器宽度。 */
  embedded?: boolean;
  itemRender?: (item: MenuItem, content: ReactNode) => ReactNode;
  linkRender?: (item: MenuItem, link: ReactNode) => ReactNode;
  itemClassName?: string | ((item: MenuItem) => string);
}
function MenuSubmenu({
  open,
  id,
  label,
  children,
}: {
  open: boolean;
  id: string;
  label?: string;
  children: () => ReactNode;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const [expanded, setExpanded] = useState(open);
  const [visited, setVisited] = useState(open);
  if (open && !visited) setVisited(true);
  useBrowserLayoutEffect(() => {
    if (expanded === open) return;
    // Establish layout with lazy content mounted before changing the transition target.
    panel.current?.getBoundingClientRect();
    setExpanded(open);
  }, [expanded, open]);
  return (
    <div
      ref={panel}
      id={id}
      role="menu"
      className="leaf-menu__submenu"
      aria-label={label}
      aria-hidden={!open || undefined}
      {...inertProps(!open)}
      data-open={expanded || undefined}
    >
      <div className="leaf-menu__submenu-inner">
        <div className="leaf-menu__submenu-content">{visited && children()}</div>
      </div>
    </div>
  );
}
export function Menu(rawProps: MenuProps) {
  const {
    items,
    selectedKey,
    defaultSelectedKey = '',
    onSelect,
    openKeys,
    defaultOpenKeys = [],
    onOpenChange,
    collapsed = false,
    embedded = false,
    variant = 'neutral',
    itemRender,
    linkRender,
    itemClassName,
    className,
    ...props
  } = useComponentProps('Menu', rawProps);
  const { direction, theme } = useLeafConfig();
  const t = useText();
  const customMenuBackground =
    (props.style as Record<string, unknown> | undefined)?.['--leaf-component-menu-background'] ??
    props.style?.background ??
    props.style?.backgroundColor ??
    theme?.components?.Menu?.background;
  const hasCustomBackground =
    typeof customMenuBackground === 'string' && customMenuBackground.trim().length > 0;
  const explicitTransparentBg =
    typeof customMenuBackground === 'string' && customMenuBackground.trim() === 'transparent';
  const collapsedPopupStyle = explicitTransparentBg
    ? ({ '--leaf-component-menu-background': 'var(--leaf-color-surface-raised)' } as CSSProperties)
    : undefined;
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const [selected, setSelected] = useControllable(selectedKey, defaultSelectedKey);
  const [active, setActive] = useState<string | undefined>(undefined);
  const [opened, setOpened] = useControllable<readonly string[]>(
    openKeys,
    defaultOpenKeys,
    (keys) => onOpenChange?.([...keys]),
  );
  const [collapsedPopupKey, setCollapsedPopupKey] = useState<string | null>(null);
  useEffect(() => {
    if (!collapsed) setCollapsedPopupKey(null);
  }, [collapsed]);
  const toggle = (key: string) =>
    setOpened(opened.includes(key) ? opened.filter((value) => value !== key) : [...opened, key]);
  const visibleItems: MenuItem[] = [];
  const itemByKey = new Map<string, MenuItem>();
  const collect = (entries: readonly MenuItem[], insideVisible = true) => {
    for (const item of entries) {
      itemByKey.set(item.key, item);
      if (item.type === 'group') collect(item.children ?? [], insideVisible);
      else if (item.type !== 'divider') {
        if (insideVisible && !item.disabled) visibleItems.push(item);
        collect(item.children ?? [], insideVisible && opened.includes(item.key) && !collapsed);
      }
    }
  };
  collect(items);
  const focusKey = visibleItems.some((item) => item.key === active)
    ? active
    : (visibleItems.find((item) => item.key === selected)?.key ?? visibleItems[0]?.key);
  const getOriginal = (entry: DropdownItem): MenuItem =>
    itemByKey.get(entry.key) ?? (entry as MenuItem);
  const parentOf = (
    entries: readonly MenuItem[],
    targetKey: string,
    parentItem?: MenuItem,
  ): MenuItem | undefined => {
    for (const entry of entries) {
      if (entry.key === targetKey) return parentItem;
      const parent = parentOf(
        entry.children ?? [],
        targetKey,
        entry.type === 'group' ? parentItem : entry,
      );
      if (parent) return parent;
    }
    return undefined;
  };
  const convert = (entries: readonly MenuItem[]): DropdownItem[] =>
    entries.map((item) => ({
      ...item,
      children: item.children ? convert(item.children) : undefined,
      onClick: () => {
        if (!item.children?.length) {
          setSelected(item.key);
          onSelect?.(item.key, item);
        }
      },
    }));
  const renderItems = (entries: readonly MenuItem[], depth: number): ReactNode =>
    entries.map((item) => {
      if (item.type === 'divider') return <hr className="leaf-menu__divider" key={item.key} />;
      if (item.type === 'group')
        return (
          <MenuGroupControl key={item.key} title={item.label}>
            {renderItems(item.children ?? [], depth)}
          </MenuGroupControl>
        );
      const hasChildren = Boolean(item.children?.length);
      const expanded =
        collapsed && hasChildren ? collapsedPopupKey === item.key : opened.includes(item.key);
      const originalContent = (
        <>
          {item.icon && (
            <span className="leaf-menu__icon" aria-hidden="true">
              {item.icon}
            </span>
          )}
          {!item.icon && collapsed && (
            <span className="leaf-menu__icon" aria-hidden="true">
              {typeof item.label === 'string' ? item.label.slice(0, 1) : '·'}
            </span>
          )}
          <span className="leaf-menu__label">{item.label}</span>
          {!collapsed && item.extra != null && (
            <>
              {' '}
              <span className="leaf-menu__extra">{item.extra}</span>
            </>
          )}
          {hasChildren && <ChevronDown className="leaf-menu__arrow" size={14} aria-hidden="true" />}
        </>
      );
      const content = itemRender?.(item, originalContent) ?? originalContent;
      const common = {
        role: 'menuitem',
        'aria-current': !hasChildren && selected === item.key ? ('page' as const) : undefined,
        'aria-disabled': item.disabled || undefined,
        'aria-expanded': hasChildren ? expanded : undefined,
        'aria-controls': hasChildren ? `${id}-${item.key}` : undefined,
        'data-selected': (!hasChildren && selected === item.key) || undefined,
        'data-selectable': !hasChildren || undefined,
        'data-danger': item.danger || undefined,
        className: classes(
          'leaf-menu__item',
          typeof itemClassName === 'function' ? itemClassName(item) : itemClassName,
        ),
        tabIndex: !item.disabled && focusKey === item.key ? 0 : -1,
        'data-menu-key': item.key,
        'aria-label': collapsed && typeof item.label === 'string' ? item.label : undefined,
        onFocus: () => setActive(item.key),
        style: {
          '--leaf-menu-depth': depth,
        } as CSSProperties,
      };
      const activate = () => {
        if (item.disabled) return;
        if (hasChildren) toggle(item.key);
        else {
          setSelected(item.key);
          onSelect?.(item.key, item);
        }
      };
      if (hasChildren && collapsed)
        return (
          <div key={item.key} className="leaf-menu__entry">
            <Dropdown
              items={convert(item.children ?? [])}
              navigation={{
                selectedKey: selected,
                title: collapsed ? item.label : undefined,
                variant,
                renderLink: linkRender
                  ? (entry, link) => linkRender(getOriginal(entry), link)
                  : undefined,
                renderItem: itemRender
                  ? (entry, node) => itemRender(getOriginal(entry), node)
                  : undefined,
                getItemClassName: itemClassName
                  ? (entry) =>
                      typeof itemClassName === 'function'
                        ? itemClassName(getOriginal(entry))
                        : itemClassName
                  : undefined,
              }}
              popupWidth={208}
              popupStyle={collapsedPopupStyle}
              popupPlacement={direction === 'rtl' ? 'left-start' : 'right-start'}
              open={expanded}
              disabled={item.disabled}
              onOpenChange={(next) => setCollapsedPopupKey(next ? item.key : null)}
            >
              <button
                {...common}
                type="button"
                onKeyDown={(event) => {
                  if (
                    collapsed &&
                    event.key === (direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight')
                  ) {
                    event.preventDefault();
                    if (!item.disabled) setCollapsedPopupKey(item.key);
                  }
                }}
              >
                {content}
              </button>
            </Dropdown>
          </div>
        );
      const triggerNode =
        item.href && !hasChildren ? (
          ((link: ReactNode) => linkRender?.(item, link) ?? link)(
            <a
              {...common}
              href={item.disabled ? undefined : item.href}
              onClick={(event) => {
                if (item.disabled) event.preventDefault();
                else activate();
              }}
            >
              {content}
            </a>,
          )
        ) : (
          <button {...common} type="button" disabled={item.disabled} onClick={activate}>
            {content}
          </button>
        );
      return (
        <div key={item.key} className="leaf-menu__entry">
          {collapsed &&
          !hasChildren &&
          isValidElement<
            HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement>; disabled?: boolean }
          >(triggerNode) ? (
            <TooltipControl
              content={item.label}
              placement={direction === 'rtl' ? 'left' : 'right'}
              disabled={item.disabled || item.label == null || item.label === ''}
            >
              {triggerNode}
            </TooltipControl>
          ) : (
            triggerNode
          )}
          {hasChildren && (
            <MenuSubmenu
              id={`${id}-${item.key}`}
              open={expanded}
              label={typeof item.label === 'string' ? item.label : undefined}
            >
              {() => renderItems(item.children ?? [], depth + 1)}
            </MenuSubmenu>
          )}
        </div>
      );
    });
  return (
    <nav
      {...props}
      ref={root}
      className={classes(
        'leaf-menu',
        `leaf-menu--${variant}`,
        collapsed && 'leaf-menu--collapsed',
        embedded && 'leaf-menu--embedded',
        className,
      )}
      data-custom-background={hasCustomBackground || undefined}
      aria-label={props['aria-label'] ?? t('menu.navigationMenu')}
    >
      <div
        role="menu"
        onKeyDown={(event) => {
          if (event.defaultPrevented) return;
          if (
            !['ArrowDown', 'ArrowUp', 'ArrowRight', 'ArrowLeft', 'Home', 'End', 'Escape'].includes(
              event.key,
            )
          )
            return;
          const target = event.target as HTMLElement;
          const choices = [
            ...(root.current?.querySelectorAll<HTMLElement>(
              '[role="menuitem"]:not([aria-disabled="true"])',
            ) ?? []),
          ].filter((node) => visibleItems.some((item) => item.key === node.dataset.menuKey));
          const position = choices.indexOf(target.closest('[role="menuitem"]') as HTMLElement);
          const key = choices[position]?.dataset.menuKey;
          const item = visibleItems.find((entry) => entry.key === key);
          const focusItem = (nextKey: string) => {
            setActive(nextKey);
            queueMicrotask(() => {
              const node = [
                ...(root.current?.querySelectorAll<HTMLElement>('[data-menu-key]') ?? []),
              ].find((entry) => entry.dataset.menuKey === nextKey);
              node?.focus();
            });
          };
          if (event.key === 'Escape') {
            if (!collapsed && item) {
              const parent = parentOf(items, item.key);
              if (parent && opened.includes(parent.key)) {
                event.preventDefault();
                setOpened(opened.filter((value) => value !== parent.key));
                focusItem(parent.key);
              } else if (opened.includes(item.key)) {
                event.preventDefault();
                setOpened(opened.filter((value) => value !== item.key));
              }
            }
            return;
          }
          if (!collapsed && item) {
            if (event.key === (direction === 'rtl' ? 'ArrowLeft' : 'ArrowRight')) {
              event.preventDefault();
              if (item.children?.length) {
                if (!opened.includes(item.key)) setOpened([...opened, item.key]);
                else {
                  const firstEnabled = (entries: readonly MenuItem[]): MenuItem | undefined => {
                    for (const entry of entries) {
                      if (entry.type === 'group') {
                        const child = firstEnabled(entry.children ?? []);
                        if (child) return child;
                      } else if (!entry.disabled && entry.type !== 'divider') return entry;
                    }
                    return undefined;
                  };
                  const child = firstEnabled(item.children);
                  if (child) focusItem(child.key);
                }
              }
              return;
            }
            if (event.key === (direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft')) {
              event.preventDefault();
              if (opened.includes(item.key)) toggle(item.key);
              else {
                const parent = parentOf(items, item.key);
                if (parent) focusItem(parent.key);
              }
              return;
            }
          }
          const next =
            event.key === 'Home'
              ? 0
              : event.key === 'End'
                ? choices.length - 1
                : (position +
                    (event.key === 'ArrowUp' ||
                    event.key === (direction === 'rtl' ? 'ArrowRight' : 'ArrowLeft')
                      ? -1
                      : 1) +
                    choices.length) %
                  choices.length;
          event.preventDefault();
          const nextKey = choices[next]?.dataset.menuKey;
          if (nextKey) setActive(nextKey);
          choices[next]?.focus();
        }}
      >
        {renderItems(items, 0)}
      </div>
    </nav>
  );
}
