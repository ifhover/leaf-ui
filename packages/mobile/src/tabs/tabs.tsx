import {
  Children,
  type CSSProperties,
  isValidElement,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { TabItemConfig, TabPanelProps, TabsProps } from './tabs-types';

/** 声明式页签面板节点（搭配 Tabs 使用） */
export function TabPanel({ children }: TabPanelProps) {
  return <>{children}</>;
}

/**
 * 移动端标签页导航（Tabs）。
 * 支持滑动短条指示器跟随、吸顶头部、徽标提示及键盘方向键无障碍切换。
 */
export function Tabs({
  items,
  activeKey,
  defaultActiveKey,
  onChange,
  sticky = false,
  scrollable,
  bordered = false,
  className,
  style,
  children,
}: TabsProps) {
  const baseId = useId();
  const navRef = useRef<HTMLDivElement | null>(null);
  const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const parsedItems = useMemo<readonly TabItemConfig[]>(() => {
    if (items && items.length > 0) return items;
    const collected: TabItemConfig[] = [];
    Children.forEach(children, (child) => {
      if (isValidElement<TabPanelProps>(child) && child.props.itemKey !== undefined) {
        collected.push({
          key: child.props.itemKey,
          title: child.props.title,
          disabled: child.props.disabled,
          badge: child.props.badge,
          children: child.props.children,
        });
      }
    });
    return collected;
  }, [items, children]);

  const fallbackKey = useMemo(
    () => parsedItems.find((item) => !item.disabled)?.key ?? parsedItems[0]?.key ?? '',
    [parsedItems],
  );

  const [internalKey, setInternalKey] = useState<string>(() => defaultActiveKey ?? fallbackKey);
  const isControlled = activeKey !== undefined;
  const resolvedKey =
    isControlled && parsedItems.some((item) => item.key === activeKey)
      ? activeKey
      : parsedItems.some((item) => item.key === internalKey)
        ? internalKey
        : fallbackKey;

  const [indicator, setIndicator] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateIndicator = useCallback(() => {
    const activeButton = tabRefs.current[resolvedKey];
    if (!activeButton) {
      setIndicator((prev) => (prev.ready ? { left: 0, width: 0, ready: false } : prev));
      return;
    }
    const barWidth = Math.max(18, Math.min(26, Math.round(activeButton.offsetWidth * 0.44)));
    const nextLeft = activeButton.offsetLeft + (activeButton.offsetWidth - barWidth) / 2;
    setIndicator({ left: nextLeft, width: barWidth, ready: true });
  }, [resolvedKey]);

  useEffect(() => {
    updateIndicator();
    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      updateIndicator();
    });
    observer.observe(navEl);
    return () => {
      observer.disconnect();
    };
  }, [updateIndicator]);

  const handleSelect = (item: TabItemConfig) => {
    if (item.disabled) return;
    if (!isControlled) {
      setInternalKey(item.key);
    }
    onChange?.(item.key);
    const btn = tabRefs.current[item.key];
    if (btn && typeof btn.scrollIntoView === 'function') {
      try {
        btn.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      } catch {
        // 忽略测试环境 scrollIntoView 兼容问题
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    const enabledItems = parsedItems.filter((item) => !item.disabled);
    if (enabledItems.length === 0) return;
    const currentIndex = enabledItems.findIndex((item) => item.key === resolvedKey);
    if (currentIndex < 0) return;

    if (event.key === 'ArrowRight') {
      event.preventDefault();
      const next = enabledItems[(currentIndex + 1) % enabledItems.length];
      if (next) {
        handleSelect(next);
        tabRefs.current[next.key]?.focus();
      }
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      const prev = enabledItems[(currentIndex - 1 + enabledItems.length) % enabledItems.length];
      if (prev) {
        handleSelect(prev);
        tabRefs.current[prev.key]?.focus();
      }
    }
  };

  const isScrollable = scrollable ?? parsedItems.length > 4;
  const activeItem = parsedItems.find((item) => item.key === resolvedKey);

  const classes = [
    'leaf-m-tabs',
    isScrollable ? 'leaf-m-tabs--scrollable' : '',
    sticky ? 'leaf-m-tabs--sticky' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const indicatorStyle: CSSProperties = {
    width: `${indicator.width || 20}px`,
    transform: `translate3d(${indicator.left}px, 0, 0)`,
    opacity: indicator.ready ? 1 : 0,
  };

  return (
    <div className={classes} data-sticky={sticky ? 'true' : undefined} style={style}>
      <div
        ref={navRef}
        className="leaf-m-tabs__header"
        data-bordered={bordered ? 'true' : undefined}
        role="tablist"
        onKeyDown={handleKeyDown}
      >
        <div className="leaf-m-tabs__nav">
          {parsedItems.map((item) => {
            const selected = item.key === resolvedKey;
            const tabId = `${baseId}-tab-${item.key}`;
            const panelId = `${baseId}-panel-${item.key}`;

            return (
              <button
                key={item.key}
                ref={(el) => {
                  tabRefs.current[item.key] = el;
                }}
                id={tabId}
                type="button"
                role="tab"
                aria-selected={selected}
                aria-controls={panelId}
                disabled={item.disabled}
                tabIndex={selected ? 0 : -1}
                className="leaf-m-tabs__tab"
                data-active={selected ? 'true' : undefined}
                onClick={() => handleSelect(item)}
              >
                <span className="leaf-m-tabs__title-wrap">
                  <span className="leaf-m-tabs__title">{item.title}</span>
                  {item.badge === true ? (
                    <span className="leaf-m-tabs__dot" aria-hidden="true" />
                  ) : item.badge !== undefined && item.badge !== false ? (
                    <span className="leaf-m-tabs__badge">{item.badge}</span>
                  ) : null}
                </span>
              </button>
            );
          })}

          <span className="leaf-m-tabs__line" style={indicatorStyle} aria-hidden="true" />
        </div>
      </div>

      {activeItem && activeItem.children !== undefined ? (
        <div
          id={`${baseId}-panel-${activeItem.key}`}
          role="tabpanel"
          aria-labelledby={`${baseId}-tab-${activeItem.key}`}
          className="leaf-m-tabs__content"
        >
          {activeItem.children}
        </div>
      ) : null}
    </div>
  );
}
