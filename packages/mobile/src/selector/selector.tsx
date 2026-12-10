import { Check } from 'lucide-react';
import { type CSSProperties, useState } from 'react';
import type { SelectorProps, SelectorValue } from './selector-types';

/**
 * 移动端标签块选择组（Selector）。
 * 支持网格等宽或自适应流式胶囊排布，适合筛选标签、套餐规格与偏好选择。
 */
export function Selector<T extends SelectorValue = SelectorValue>({
  options,
  value,
  defaultValue = [],
  onChange,
  multiple = false,
  columns = 3,
  shape = 'rounded',
  showCheckMark = true,
  disabled = false,
  className,
  style,
}: SelectorProps<T>) {
  const [internalValue, setInternalValue] = useState<T[]>(() => [...defaultValue]);
  const isControlled = value !== undefined;
  const activeValues = isControlled ? value : internalValue;

  const handleToggle = (itemValue: T, itemDisabled?: boolean) => {
    if (disabled || itemDisabled) return;

    let nextValues: T[];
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

    const selectedOptions = options.filter((opt) => nextValues.includes(opt.value));
    onChange?.(nextValues, selectedOptions);
  };

  const isFlow = columns <= 0;
  const classes = [
    'leaf-m-selector',
    isFlow ? 'leaf-m-selector--flow' : 'leaf-m-selector--grid',
    shape === 'pill' ? 'leaf-m-selector--pill' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const mergedStyle = (
    isFlow
      ? style
      : {
          '--leaf-m-selector-columns': String(Math.max(1, Math.floor(columns))),
          ...style,
        }
  ) as CSSProperties;

  return (
    <div
      className={classes}
      data-shape={shape}
      data-layout={isFlow ? 'flow' : 'grid'}
      style={mergedStyle}
    >
      {options.map((option) => {
        const selected = activeValues.includes(option.value);
        const itemDisabled = Boolean(disabled || option.disabled);

        return (
          <button
            key={String(option.value)}
            type="button"
            disabled={itemDisabled}
            aria-pressed={selected}
            data-selected={selected ? 'true' : undefined}
            className="leaf-m-selector__item"
            onClick={() => handleToggle(option.value, option.disabled)}
          >
            <span className="leaf-m-selector__label">{option.label}</span>
            {option.description !== undefined ? (
              <span className="leaf-m-selector__description">{option.description}</span>
            ) : null}

            {selected && showCheckMark && shape !== 'pill' ? (
              <span className="leaf-m-selector__check-mark" aria-hidden="true">
                <Check size={10} strokeWidth={2.8} />
              </span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}
