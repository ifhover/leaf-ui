import { ChevronDown, Plus } from 'lucide-react';
import { type HTMLAttributes, type ReactNode, useId, useRef, useState } from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { classes } from '../shared/classes';
import { inertProps } from '../shared/inert';
import { usePresence } from '../shared/presence';
import type { ControlSize } from '../shared/types';

export type CollapseVariant = 'default' | 'separated';
export type CollapseIndicator = 'chevron' | 'plus';

export interface CollapseItem {
  key: string;
  label: ReactNode;
  /** 标题下方的辅助说明文字。 */
  description?: ReactNode;
  /** 标题前的引导图标。 */
  icon?: ReactNode;
  children: ReactNode;
  disabled?: boolean;
  extra?: ReactNode;
}
export interface CollapseProps
  extends Omit<HTMLAttributes<HTMLElement>, 'onChange' | 'defaultValue'> {
  items: readonly CollapseItem[];
  activeKey?: string | readonly string[];
  defaultActiveKey?: string | readonly string[];
  onChange?: (keys: string[]) => void;
  accordion?: boolean;
  /** 展示形态：默认分割线样式（`'default'`）或独立卡片分离样式（`'separated'`）。 @default 'default' */
  variant?: CollapseVariant;
  /** 右侧展开指示器样式：箭头翻转（`'chevron'`）或加号旋转（`'plus'`）。 @default 'chevron' */
  indicator?: CollapseIndicator;
  /** 是否显示边框；默认样式下为 `false`，分离样式下为 `true`。 */
  bordered?: boolean;
  size?: ControlSize;
  destroyInactive?: boolean;
}
const keys = (value: string | readonly string[]) => (typeof value === 'string' ? [value] : value);
export function Collapse(rawProps: CollapseProps) {
  const {
    items,
    activeKey,
    defaultActiveKey = [],
    onChange,
    accordion = false,
    variant = 'default',
    indicator = 'chevron',
    bordered,
    size = 'md',
    destroyInactive = false,
    className,
    'aria-label': label,
    ...props
  } = useComponentProps('Collapse', rawProps);
  const { messages } = useLeafConfig();
  const [internal, setInternal] = useState(() => keys(defaultActiveKey));
  const requested = keys(activeKey ?? internal);
  const current = accordion ? requested.slice(0, 1) : requested;
  const [visited, setVisited] = useState<readonly string[]>(current);
  const newlyOpened = current.filter((key) => !visited.includes(key));
  if (newlyOpened.length) setVisited([...visited, ...newlyOpened]);
  const id = useId();
  const root = useRef<HTMLElement>(null);
  const resolvedBordered = bordered ?? variant === 'separated';
  const toggle = (item: CollapseItem) => {
    if (item.disabled) return;
    const next = current.includes(item.key)
      ? current.filter((key) => key !== item.key)
      : accordion
        ? [item.key]
        : [...current, item.key];
    if (activeKey === undefined) setInternal(next);
    onChange?.([...next]);
  };
  return (
    <section
      {...props}
      ref={root}
      aria-label={label ?? messages.collapse.label}
      className={classes(
        'leaf-collapse',
        `leaf-collapse--${variant}`,
        `leaf-collapse--${size}`,
        resolvedBordered && 'leaf-collapse--bordered',
        `leaf-collapse--indicator-${indicator}`,
        className,
      )}
    >
      {items.map((item, index) => {
        const open = current.includes(item.key);
        return (
          <div
            className="leaf-collapse__item"
            key={item.key}
            data-open={open || undefined}
            data-disabled={item.disabled || undefined}
          >
            <div className="leaf-collapse__header">
              <button
                id={`${id}-trigger-${index}`}
                type="button"
                className="leaf-collapse__trigger"
                aria-expanded={open}
                aria-controls={`${id}-panel-${index}`}
                disabled={item.disabled}
                onClick={() => toggle(item)}
                onKeyDown={(event) => {
                  if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(event.key)) return;
                  event.preventDefault();
                  const buttons = [
                    ...(root.current?.querySelectorAll<HTMLButtonElement>(
                      '.leaf-collapse__trigger:not(:disabled)',
                    ) ?? []),
                  ];
                  const position = buttons.indexOf(event.currentTarget);
                  const next =
                    event.key === 'Home'
                      ? 0
                      : event.key === 'End'
                        ? buttons.length - 1
                        : (position + (event.key === 'ArrowDown' ? 1 : -1) + buttons.length) %
                          buttons.length;
                  buttons[next]?.focus();
                }}
              >
                {item.icon != null && (
                  <span className="leaf-collapse__icon" aria-hidden="true">
                    {item.icon}
                  </span>
                )}
                <span className="leaf-collapse__heading">
                  <span className="leaf-collapse__title">{item.label}</span>
                  {item.description != null && (
                    <span className="leaf-collapse__description">{item.description}</span>
                  )}
                </span>
                <span className="leaf-collapse__indicator" aria-hidden="true">
                  {indicator === 'plus' ? <Plus /> : <ChevronDown />}
                </span>
              </button>
              {item.extra != null && <div className="leaf-collapse__extra">{item.extra}</div>}
            </div>
            <CollapsePanel
              id={`${id}-panel-${index}`}
              labelledBy={`${id}-trigger-${index}`}
              open={open}
              destroyInactive={destroyInactive}
              visited={visited.includes(item.key)}
            >
              {item.children}
            </CollapsePanel>
          </div>
        );
      })}
    </section>
  );
}

function CollapsePanel({
  id,
  labelledBy,
  open,
  destroyInactive,
  visited,
  children,
}: {
  id: string;
  labelledBy: string;
  open: boolean;
  destroyInactive: boolean;
  visited: boolean;
  children: ReactNode;
}) {
  const panel = useRef<HTMLElement>(null);
  const present = usePresence(open, panel);
  return (
    <section
      ref={panel}
      id={id}
      aria-labelledby={labelledBy}
      aria-hidden={!open || undefined}
      {...inertProps(!open)}
      className="leaf-collapse__panel"
    >
      <div className="leaf-collapse__inner">
        <div className="leaf-collapse__body">
          {(open || (destroyInactive ? present : visited)) && children}
        </div>
      </div>
    </section>
  );
}
