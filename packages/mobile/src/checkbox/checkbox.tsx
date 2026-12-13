import { Check, Minus } from 'lucide-react';
import { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type {
  CheckboxGroupProps,
  CheckboxProps,
  CheckboxShape,
  CheckboxSize,
  CheckboxValue,
} from './checkbox-types';

interface CheckboxGroupContextValue {
  values: readonly CheckboxValue[];
  disabled: boolean;
  size?: CheckboxSize;
  shape?: CheckboxShape;
  toggleValue: (value: CheckboxValue, checked: boolean) => void;
}

const CheckboxGroupContext = createContext<CheckboxGroupContextValue | null>(null);

/**
 * 移动端复选框（Checkbox）。
 * 原生 <input type="checkbox"> 语义驱动，支持受控/非受控、indeterminate 半选态与扩展触控热区。
 */
export function Checkbox({
  checked,
  defaultChecked = false,
  indeterminate = false,
  disabled = false,
  size,
  shape,
  value,
  onChange,
  children,
  'aria-label': ariaLabel,
  className,
  style,
}: CheckboxProps) {
  const group = useContext(CheckboxGroupContext);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [internalChecked, setInternalChecked] = useState<boolean>(defaultChecked);

  const inGroup = group !== null && value !== undefined;
  const resolvedChecked = inGroup
    ? group.values.includes(value)
    : checked !== undefined
      ? checked
      : internalChecked;
  const resolvedDisabled = disabled || (group?.disabled ?? false);
  const resolvedSize = size ?? group?.size ?? 'md';
  const resolvedShape = shape ?? group?.shape ?? 'circle';

  useEffect(() => {
    if (inputRef.current) {
      inputRef.current.indeterminate = Boolean(indeterminate);
    }
  }, [indeterminate]);

  const handleInputChange = (nextChecked: boolean) => {
    if (resolvedDisabled) return;
    if (inGroup && value !== undefined) {
      group.toggleValue(value, nextChecked);
    } else if (checked === undefined) {
      setInternalChecked(nextChecked);
    }
    onChange?.(nextChecked);
  };

  const iconSize = resolvedSize === 'sm' ? 12 : 14;
  const isActive = resolvedChecked || indeterminate;

  const classes = [
    'leaf-m-checkbox',
    `leaf-m-checkbox--${resolvedSize}`,
    `leaf-m-checkbox--${resolvedShape}`,
    isActive ? 'leaf-m-checkbox--checked' : '',
    indeterminate ? 'leaf-m-checkbox--indeterminate' : '',
    resolvedDisabled ? 'leaf-m-checkbox--disabled' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <label
      className={classes}
      data-checked={resolvedChecked ? 'true' : undefined}
      data-indeterminate={indeterminate ? 'true' : undefined}
      data-disabled={resolvedDisabled ? 'true' : undefined}
      style={style}
    >
      <span className="leaf-m-checkbox__control">
        <input
          ref={inputRef}
          type="checkbox"
          className="leaf-m-checkbox__input"
          checked={resolvedChecked}
          disabled={resolvedDisabled}
          aria-label={ariaLabel}
          onChange={(event) => handleInputChange(event.target.checked)}
        />
        <span className="leaf-m-checkbox__box" aria-hidden="true">
          {indeterminate ? (
            <Minus size={iconSize} strokeWidth={2.6} />
          ) : resolvedChecked ? (
            <Check size={iconSize} strokeWidth={2.6} />
          ) : null}
        </span>
      </span>

      {children !== undefined && children !== null ? (
        <span className="leaf-m-checkbox__label">{children}</span>
      ) : null}
    </label>
  );
}

/**
 * 移动端复选框分组容器（CheckboxGroup）。
 */
export function CheckboxGroup({
  value,
  defaultValue = [],
  onChange,
  options,
  disabled = false,
  size = 'md',
  shape = 'circle',
  direction = 'vertical',
  children,
  className,
  style,
}: CheckboxGroupProps) {
  const [internalValues, setInternalValues] = useState<CheckboxValue[]>(() => [...defaultValue]);
  const isControlled = value !== undefined;
  const activeValues = isControlled ? value : internalValues;

  const contextValue = useMemo<CheckboxGroupContextValue>(
    () => ({
      values: activeValues,
      disabled,
      size,
      shape,
      toggleValue: (targetValue, nextChecked) => {
        const nextValues = nextChecked
          ? activeValues.includes(targetValue)
            ? [...activeValues]
            : [...activeValues, targetValue]
          : activeValues.filter((item) => item !== targetValue);

        if (!isControlled) {
          setInternalValues(nextValues);
        }
        onChange?.(nextValues);
      },
    }),
    [activeValues, disabled, size, shape, isControlled, onChange],
  );

  const classes = ['leaf-m-checkbox-group', `leaf-m-checkbox-group--${direction}`, className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <CheckboxGroupContext.Provider value={contextValue}>
      <fieldset className={classes} data-direction={direction} style={style}>
        {options
          ? options.map((option) => (
              <Checkbox key={String(option.value)} value={option.value} disabled={option.disabled}>
                {option.label}
              </Checkbox>
            ))
          : children}
      </fieldset>
    </CheckboxGroupContext.Provider>
  );
}
