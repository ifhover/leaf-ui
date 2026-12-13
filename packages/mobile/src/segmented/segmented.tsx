import {
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import type { SegmentedOption, SegmentedProps, SegmentedValue } from './segmented-types';

/**
 * 移动端分段控制器（Segmented）。
 * 提供浅灰胶囊外轨与纯白滑动选中滑块，支持受控/非受控、尺寸切换、通栏均分及键盘方向键切换。
 */
export function Segmented<T extends SegmentedValue = SegmentedValue>({
  options,
  value,
  defaultValue,
  onChange,
  size = 'md',
  block = false,
  disabled = false,
  'aria-label': ariaLabel,
  className,
  style,
}: SegmentedProps<T>) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const itemRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  const fallbackValue = useMemo<T | undefined>(
    () => (options.find((opt) => !opt.disabled) ?? options[0])?.value,
    [options],
  );

  const [internalValue, setInternalValue] = useState<T | undefined>(() =>
    defaultValue !== undefined ? defaultValue : fallbackValue,
  );
  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;

  const [thumb, setThumb] = useState<{ left: number; width: number; ready: boolean }>({
    left: 0,
    width: 0,
    ready: false,
  });

  const updateThumb = useCallback(() => {
    if (activeValue === undefined) {
      setThumb((prev) => (prev.ready ? { left: 0, width: 0, ready: false } : prev));
      return;
    }
    const activeButton = itemRefs.current[String(activeValue)];
    if (!activeButton) {
      setThumb((prev) => (prev.ready ? { left: 0, width: 0, ready: false } : prev));
      return;
    }
    setThumb({
      left: activeButton.offsetLeft,
      width: activeButton.offsetWidth,
      ready: true,
    });
  }, [activeValue]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: 选项列表变更时同步重新测量滑块几何位置
  useEffect(() => {
    updateThumb();
    const rootEl = rootRef.current;
    if (!rootEl || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      updateThumb();
    });
    observer.observe(rootEl);
    return () => {
      observer.disconnect();
    };
  }, [updateThumb, options]);

  const selectOption = (option: SegmentedOption<T>) => {
    if (disabled || option.disabled) return;
    if (!isControlled) {
      setInternalValue(option.value);
    }
    if (option.value !== activeValue) {
      onChange?.(option.value);
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    const enabled = options.filter((opt) => !opt.disabled);
    if (enabled.length === 0) return;

    const currentIndex = enabled.findIndex((opt) => opt.value === activeValue);
    let nextOption: SegmentedOption<T> | undefined;

    if (event.key === 'ArrowRight' || event.key === 'ArrowDown') {
      event.preventDefault();
      nextOption = enabled[(currentIndex + 1 + enabled.length) % enabled.length];
    } else if (event.key === 'ArrowLeft' || event.key === 'ArrowUp') {
      event.preventDefault();
      nextOption =
        enabled[(currentIndex <= 0 ? enabled.length - 1 : currentIndex - 1) % enabled.length];
    } else if (event.key === 'Home') {
      event.preventDefault();
      nextOption = enabled[0];
    } else if (event.key === 'End') {
      event.preventDefault();
      nextOption = enabled[enabled.length - 1];
    }

    if (nextOption) {
      selectOption(nextOption);
      itemRefs.current[String(nextOption.value)]?.focus();
    }
  };

  const classes = [
    'leaf-m-segmented',
    `leaf-m-segmented--${size}`,
    block ? 'leaf-m-segmented--block' : '',
    disabled ? 'leaf-m-segmented--disabled' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const thumbStyle: CSSProperties = {
    width: `${thumb.width}px`,
    transform: `translate3d(${thumb.left}px, 0, 0)`,
    opacity: thumb.ready && thumb.width > 0 ? 1 : 0,
  };

  const firstEnabledKey = options.find((opt) => !disabled && !opt.disabled)?.value;
  const hasMatchingSelected = options.some((opt) => opt.value === activeValue && !opt.disabled);

  return (
    <div
      ref={rootRef}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      className={classes}
      data-size={size}
      style={style}
      onKeyDown={handleKeyDown}
    >
      <span className="leaf-m-segmented__thumb" style={thumbStyle} aria-hidden="true" />

      {options.map((option) => {
        const key = String(option.value);
        const isSelected = option.value === activeValue;
        const isDisabled = disabled || Boolean(option.disabled);
        const tabIndex = isDisabled
          ? -1
          : isSelected || (!hasMatchingSelected && option.value === firstEnabledKey)
            ? 0
            : -1;

        return (
          /* biome-ignore lint/a11y/useSemanticElements: 分段控制器使用按钮配合滑动滑块与键盘漫游焦点 */
          <button
            key={key}
            ref={(el) => {
              itemRefs.current[key] = el;
            }}
            type="button"
            role="radio"
            aria-checked={isSelected}
            disabled={isDisabled}
            tabIndex={tabIndex}
            className="leaf-m-segmented__item"
            data-selected={isSelected ? 'true' : undefined}
            onClick={() => selectOption(option)}
          >
            <span className="leaf-m-segmented__label">{option.label}</span>
          </button>
        );
      })}
    </div>
  );
}
