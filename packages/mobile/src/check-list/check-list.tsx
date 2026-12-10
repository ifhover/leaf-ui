import { Check } from 'lucide-react';
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';
import type { CheckListItemProps, CheckListProps, CheckListValue } from './check-list-types';

interface CheckListContextValue {
  selectedValues: readonly CheckListValue[];
  disabled: boolean;
  readOnly: boolean;
  activeIcon?: ReactNode;
  toggleValue: (itemValue: CheckListValue) => void;
}

const CheckListContext = createContext<CheckListContextValue | null>(null);

/**
 * 移动端卡片式列表单选/多选组件（CheckList）。
 * 整行可点击并在右侧呈现主色勾选，采用与 FormGroup 一致的圆角分组与左留白细分割线外观。
 */
export function CheckList({
  value,
  defaultValue = [],
  onChange,
  multiple = false,
  surface = 'white',
  inset = true,
  disabled = false,
  readOnly = false,
  activeIcon,
  className,
  style,
  children,
}: CheckListProps) {
  const [internalValue, setInternalValue] = useState<CheckListValue[]>(() => [...defaultValue]);
  const isControlled = value !== undefined;
  const activeValues = isControlled ? value : internalValue;

  const toggleValue = useCallback(
    (itemValue: CheckListValue) => {
      if (disabled || readOnly) return;

      let nextValues: CheckListValue[];
      if (multiple) {
        const exists = activeValues.includes(itemValue);
        nextValues = exists
          ? activeValues.filter((val) => val !== itemValue)
          : [...activeValues, itemValue];
      } else {
        nextValues = [itemValue];
      }

      if (!isControlled) {
        setInternalValue(nextValues);
      }
      onChange?.(nextValues);
    },
    [disabled, readOnly, multiple, activeValues, isControlled, onChange],
  );

  const contextValue = useMemo<CheckListContextValue>(
    () => ({
      selectedValues: activeValues,
      disabled,
      readOnly,
      activeIcon,
      toggleValue,
    }),
    [activeValues, disabled, readOnly, activeIcon, toggleValue],
  );

  const classes = [
    'leaf-m-check-list',
    disabled ? 'leaf-m-check-list--disabled' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <CheckListContext.Provider value={contextValue}>
      <div
        className={classes}
        data-surface={surface}
        data-inset={inset ? 'true' : undefined}
        style={style}
      >
        {children}
      </div>
    </CheckListContext.Provider>
  );
}

/** CheckList 内部单行条目 */
export function CheckListItem({
  value,
  title,
  description,
  prefix,
  extra,
  disabled,
  readOnly,
  className,
  style,
  children,
}: CheckListItemProps) {
  const context = useContext(CheckListContext);
  const checked = context ? context.selectedValues.includes(value) : false;
  const isDisabled = disabled ?? context?.disabled ?? false;
  const isReadOnly = readOnly ?? context?.readOnly ?? false;

  const handleClick = () => {
    if (isDisabled || isReadOnly) return;
    context?.toggleValue(value);
  };

  const classes = [
    'leaf-m-check-list__item',
    checked ? 'leaf-m-check-list__item--checked' : '',
    isDisabled ? 'leaf-m-check-list__item--disabled' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const mainLabel = children ?? title;
  const checkNode =
    context?.activeIcon !== undefined ? (
      context.activeIcon
    ) : (
      <Check size={18} strokeWidth={2.3} aria-hidden="true" />
    );

  return (
    <button
      type="button"
      className={classes}
      disabled={isDisabled}
      aria-pressed={checked}
      data-checked={checked ? 'true' : undefined}
      style={style}
      onClick={handleClick}
    >
      {prefix !== undefined ? <span className="leaf-m-check-list__prefix">{prefix}</span> : null}

      <span className="leaf-m-check-list__main">
        {mainLabel !== undefined ? (
          <span className="leaf-m-check-list__title">{mainLabel}</span>
        ) : null}
        {description !== undefined ? (
          <span className="leaf-m-check-list__description">{description}</span>
        ) : null}
      </span>

      {extra !== undefined ? <span className="leaf-m-check-list__extra">{extra}</span> : null}

      <span className="leaf-m-check-list__check" aria-hidden="true">
        {checked ? checkNode : null}
      </span>
    </button>
  );
}
