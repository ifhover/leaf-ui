import { X } from 'lucide-react';
import { type ChangeEvent, forwardRef, type MouseEvent, useEffect, useRef, useState } from 'react';
import { useFormItemContext } from '../form/form-context';
import type { TextAreaProps } from './text-area-types';

const DEFAULT_LINE_HEIGHT_PX = 22;

/**
 * 移动端多行文本框。
 * 默认无边框透明外观（适合搭配 FormItem），可选 variant="filled" 呈浅灰圆角填充块，支持自动增高、清空与字数统计。
 */
export const TextArea = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextArea(
  {
    value,
    defaultValue = '',
    onChange,
    onClear,
    variant = 'plain',
    rows = 3,
    autoSize = false,
    clearable = false,
    showCount = false,
    status,
    maxLength,
    disabled,
    readOnly,
    id,
    className,
    style,
    ...restProps
  },
  ref,
) {
  const formItemContext = useFormItemContext();
  const [internalValue, setInternalValue] = useState(defaultValue);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const resolvedDisabled = disabled ?? formItemContext?.disabled ?? false;
  const resolvedReadOnly = readOnly ?? formItemContext?.readOnly ?? false;
  const resolvedStatus = status ?? (formItemContext?.error ? 'error' : 'default');
  const resolvedId = id ?? formItemContext?.inputId;

  const showClearButton =
    clearable && !resolvedDisabled && !resolvedReadOnly && currentValue.length > 0;
  const showFooter = showClearButton || showCount;

  const setMergedRef = (node: HTMLTextAreaElement | null) => {
    textareaRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;

    if (!autoSize) {
      el.style.height = '';
      el.style.overflowY = '';
      return;
    }

    const minRows = typeof autoSize === 'object' ? (autoSize.minRows ?? rows) : rows;
    const maxRows = typeof autoSize === 'object' ? autoSize.maxRows : undefined;
    const minHeight = minRows * DEFAULT_LINE_HEIGHT_PX;
    const maxHeight = maxRows !== undefined ? maxRows * DEFAULT_LINE_HEIGHT_PX : undefined;

    el.style.height = 'auto';
    // 结合当前受控值与 scrollHeight 计算自适应目标高度
    const contentHeight = currentValue.length >= 0 ? el.scrollHeight : minHeight;
    let targetHeight = Math.max(minHeight, contentHeight);
    if (maxHeight !== undefined) {
      targetHeight = Math.min(maxHeight, targetHeight);
      el.style.overflowY = contentHeight > maxHeight ? 'auto' : 'hidden';
    } else {
      el.style.overflowY = 'hidden';
    }
    el.style.height = `${targetHeight}px`;
  }, [autoSize, rows, currentValue]);

  const handleChange = (event: ChangeEvent<HTMLTextAreaElement>) => {
    const nextValue = event.target.value;
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue, event);
  };

  const handleClear = () => {
    if (!isControlled) {
      setInternalValue('');
    }
    onChange?.('');
    onClear?.();
    textareaRef.current?.focus();
  };

  const handlePreventMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault();
  };

  const classes = [
    'leaf-m-text-area',
    variant === 'filled' ? 'leaf-m-text-area--filled' : 'leaf-m-text-area--plain',
    resolvedDisabled ? 'leaf-m-text-area--disabled' : '',
    resolvedStatus === 'error' ? 'leaf-m-text-area--error' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} data-variant={variant} data-status={resolvedStatus} style={style}>
      <textarea
        {...restProps}
        ref={setMergedRef}
        id={resolvedId}
        rows={rows}
        value={currentValue}
        maxLength={maxLength}
        disabled={resolvedDisabled}
        readOnly={resolvedReadOnly}
        aria-invalid={resolvedStatus === 'error' ? true : restProps['aria-invalid']}
        className="leaf-m-text-area__control"
        onChange={handleChange}
      />

      {showFooter ? (
        <div className="leaf-m-text-area__footer">
          {showClearButton ? (
            <button
              type="button"
              className="leaf-m-text-area__clear"
              aria-label="清空内容"
              onMouseDown={handlePreventMouseDown}
              onClick={handleClear}
            >
              <X size={11} strokeWidth={2.4} aria-hidden="true" />
            </button>
          ) : null}

          {showCount ? (
            <span className="leaf-m-text-area__count">
              {maxLength !== undefined
                ? `${currentValue.length}/${maxLength}`
                : currentValue.length}
            </span>
          ) : null}
        </div>
      ) : null}
    </div>
  );
});
