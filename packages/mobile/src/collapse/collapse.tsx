import { ChevronDown } from 'lucide-react';
import { Children, isValidElement, useId, useMemo, useState } from 'react';
import type {
  CollapseItem,
  CollapseKey,
  CollapsePanelProps,
  CollapseProps,
} from './collapse-types';

function normalizeKeys(raw: CollapseKey | readonly CollapseKey[] | undefined): CollapseKey[] {
  if (raw === undefined) return [];
  return Array.isArray(raw) ? [...raw] : [raw as CollapseKey];
}

/** 声明式折叠面板子项（搭配 Collapse 使用） */
export function CollapsePanel({ children }: CollapsePanelProps) {
  return <>{children}</>;
}

/**
 * 移动端折叠面板（Collapse）。
 * 支持多面板同时展开与手风琴（accordion）互斥模式，样式与 FormGroup 分组卡片自然对齐。
 */
export function Collapse({
  items,
  activeKey,
  defaultActiveKey,
  accordion = false,
  onChange,
  surface = 'white',
  inset = true,
  bordered = false,
  className,
  style,
  children,
}: CollapseProps) {
  const baseId = useId();

  const parsedItems = useMemo<readonly CollapseItem[]>(() => {
    if (items && items.length > 0) return items;
    const collected: CollapseItem[] = [];
    Children.forEach(children, (child) => {
      if (isValidElement<CollapsePanelProps>(child) && child.props.itemKey !== undefined) {
        collected.push({
          key: child.props.itemKey,
          title: child.props.title,
          extra: child.props.extra,
          disabled: child.props.disabled,
          children: child.props.children,
        });
      }
    });
    return collected;
  }, [items, children]);

  const [internalKeys, setInternalKeys] = useState<CollapseKey[]>(() => {
    const initial = normalizeKeys(defaultActiveKey);
    return accordion ? initial.slice(0, 1) : initial;
  });

  const isControlled = activeKey !== undefined;
  const rawActiveKeys = isControlled ? normalizeKeys(activeKey) : internalKeys;
  const resolvedKeys = accordion ? rawActiveKeys.slice(0, 1) : rawActiveKeys;
  const activeKeySet = useMemo(() => new Set(resolvedKeys.map((k) => String(k))), [resolvedKeys]);

  const handleToggle = (item: CollapseItem) => {
    if (item.disabled) return;
    const targetId = String(item.key);
    const isExpanded = activeKeySet.has(targetId);

    let nextKeys: CollapseKey[];
    if (accordion) {
      nextKeys = isExpanded ? [] : [item.key];
    } else if (isExpanded) {
      nextKeys = resolvedKeys.filter((k) => String(k) !== targetId);
    } else {
      nextKeys = [...resolvedKeys, item.key];
    }

    if (!isControlled) {
      setInternalKeys(nextKeys);
    }
    onChange?.(nextKeys);
  };

  const classes = ['leaf-m-collapse', className ?? ''].filter(Boolean).join(' ');

  return (
    <div
      className={classes}
      data-surface={surface}
      data-inset={inset}
      data-bordered={bordered ? 'true' : undefined}
      style={style}
    >
      <div className="leaf-m-collapse__card">
        {parsedItems.map((item) => {
          const keyStr = String(item.key);
          const expanded = activeKeySet.has(keyStr);
          const headerId = `${baseId}-header-${keyStr}`;
          const panelId = `${baseId}-panel-${keyStr}`;

          return (
            <div
              key={keyStr}
              className="leaf-m-collapse__item"
              data-expanded={expanded ? 'true' : undefined}
              data-disabled={item.disabled ? 'true' : undefined}
            >
              <button
                id={headerId}
                type="button"
                className="leaf-m-collapse__header"
                aria-expanded={expanded}
                aria-controls={panelId}
                disabled={item.disabled}
                onClick={() => handleToggle(item)}
              >
                <span className="leaf-m-collapse__title">{item.title}</span>
                {item.extra !== undefined ? (
                  <span className="leaf-m-collapse__extra">{item.extra}</span>
                ) : null}
                <ChevronDown
                  className="leaf-m-collapse__arrow"
                  size={17}
                  strokeWidth={2}
                  aria-hidden="true"
                />
              </button>

              <section
                id={panelId}
                aria-labelledby={headerId}
                aria-hidden={!expanded || undefined}
                className="leaf-m-collapse__body"
                data-expanded={expanded ? 'true' : 'false'}
              >
                <div className="leaf-m-collapse__body-inner">
                  <div className="leaf-m-collapse__content">{item.children}</div>
                </div>
              </section>
            </div>
          );
        })}
      </div>
    </div>
  );
}
