import { useState } from 'react';
import type { TabBarItem, TabBarProps } from './tab-bar-types';

function formatBadge(badge: TabBarItem['badge']): string | null {
  if (badge === undefined || badge === false || badge === null || badge === true) return null;
  if (typeof badge === 'number') {
    return badge > 99 ? '99+' : String(badge);
  }
  return String(badge);
}

/**
 * 移动端底部标签导航栏（TabBar）。
 * 支持选中态图标切换、红点/数字徽标（超 99 自动折叠）、底部固定与安全区适配。
 */
export function TabBar({
  items,
  activeKey,
  defaultActiveKey,
  onChange,
  fixed = false,
  safeArea = true,
  bordered = true,
  className,
  style,
}: TabBarProps) {
  const fallbackKey = items.find((item) => !item.disabled)?.key ?? items[0]?.key ?? '';
  const [internalKey, setInternalKey] = useState<string>(() => defaultActiveKey ?? fallbackKey);
  const isControlled = activeKey !== undefined;
  const resolvedKey = isControlled ? activeKey : internalKey;

  const handleSelect = (item: TabBarItem) => {
    if (item.disabled) return;
    if (!isControlled) {
      setInternalKey(item.key);
    }
    onChange?.(item.key);
  };

  const classes = [
    'leaf-m-tab-bar',
    fixed ? 'leaf-m-tab-bar--fixed' : '',
    safeArea ? 'leaf-m-tab-bar--safe-area' : '',
    bordered ? 'leaf-m-tab-bar--bordered' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <nav className={classes} aria-label="底部导航" style={style}>
      {items.map((item) => {
        const selected = item.key === resolvedKey;
        const badgeText = formatBadge(item.badge);

        return (
          <button
            key={item.key}
            type="button"
            disabled={item.disabled}
            aria-current={selected ? 'page' : undefined}
            data-active={selected ? 'true' : undefined}
            className="leaf-m-tab-bar__item"
            onClick={() => handleSelect(item)}
          >
            <span className="leaf-m-tab-bar__icon-wrap">
              <span className="leaf-m-tab-bar__icon" aria-hidden="true">
                {selected && item.activeIcon !== undefined ? item.activeIcon : item.icon}
              </span>
              {item.badge === true ? (
                <span className="leaf-m-tab-bar__dot" aria-hidden="true" />
              ) : badgeText !== null ? (
                <span className="leaf-m-tab-bar__badge">{badgeText}</span>
              ) : null}
            </span>

            <span className="leaf-m-tab-bar__label">{item.title}</span>
          </button>
        );
      })}
    </nav>
  );
}
