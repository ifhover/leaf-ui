import { Eye, EyeOff, X } from 'lucide-react';
import { type ChangeEvent, forwardRef, type MouseEvent, useRef, useState } from 'react';
import { useFormItemContext } from '../form/form-context';
import type { InputProps } from './input-types';

/**
 * 移动端单行输入框。
 * 默认无边框透明外观（适合放入 FormItem 搭配 label 与分割线），也可通过 variant="filled" 展示为独立浅灰圆角填充块。
 */
export const Input = forwardRef<HTMLInputElement, InputProps>(function Input(
  {
    value,
    defaultValue = '',
    onChange,
    onClear,
    clearable = false,
    showPasswordToggle = false,
    prefix,
    suffix,
    variant = 'plain',
    align,
    status,
    showCount = false,
    type = 'text',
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
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputRef = useRef<HTMLInputElement | null>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const resolvedAlign = align ?? formItemContext?.align ?? 'left';
  const resolvedDisabled = disabled ?? formItemContext?.disabled ?? false;
  const resolvedReadOnly = readOnly ?? formItemContext?.readOnly ?? false;
  const resolvedStatus = status ?? (formItemContext?.error ? 'error' : 'default');
  const resolvedId = id ?? formItemContext?.inputId;

  const isPasswordMode = showPasswordToggle || type === 'password';
  const resolvedType =
    showPasswordToggle && passwordVisible
      ? 'text'
      : isPasswordMode && type !== 'text'
        ? type
        : type;

  const showClearButton =
    clearable && !resolvedDisabled && !resolvedReadOnly && currentValue.length > 0;

  const setMergedRef = (node: HTMLInputElement | null) => {
    inputRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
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
    inputRef.current?.focus();
  };

  const handlePreventMouseDown = (event: MouseEvent<HTMLButtonElement>) => {
    // 防止点击清空或显隐按钮时触发输入框短暂失焦
    event.preventDefault();
  };

  const classes = [
    'leaf-m-input',
    variant === 'filled' ? 'leaf-m-input--filled' : 'leaf-m-input--plain',
    resolvedDisabled ? 'leaf-m-input--disabled' : '',
    resolvedStatus === 'error' ? 'leaf-m-input--error' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      data-variant={variant}
      data-align={resolvedAlign}
      data-status={resolvedStatus}
      style={style}
    >
      {prefix !== undefined ? <span className="leaf-m-input__prefix">{prefix}</span> : null}

      <input
        {...restProps}
        ref={setMergedRef}
        id={resolvedId}
        type={resolvedType}
        value={currentValue}
        maxLength={maxLength}
        disabled={resolvedDisabled}
        readOnly={resolvedReadOnly}
        aria-invalid={resolvedStatus === 'error' ? true : restProps['aria-invalid']}
        className="leaf-m-input__control"
        onChange={handleInputChange}
      />

      {showClearButton ? (
        <button
          type="button"
          className="leaf-m-input__clear"
          aria-label="清空输入"
          onMouseDown={handlePreventMouseDown}
          onClick={handleClear}
        >
          <X size={11} strokeWidth={2.4} aria-hidden="true" />
        </button>
      ) : null}

      {showPasswordToggle && !resolvedDisabled ? (
        <button
          type="button"
          className="leaf-m-input__action"
          aria-label={passwordVisible ? '隐藏密码' : '显示密码'}
          aria-pressed={passwordVisible}
          onMouseDown={handlePreventMouseDown}
          onClick={() => setPasswordVisible((prev) => !prev)}
        >
          {passwordVisible ? (
            <Eye size={17} aria-hidden="true" />
          ) : (
            <EyeOff size={17} aria-hidden="true" />
          )}
        </button>
      ) : null}

      {showCount ? (
        <span className="leaf-m-input__count">
          {maxLength !== undefined ? `${currentValue.length}/${maxLength}` : currentValue.length}
        </span>
      ) : null}

      {suffix !== undefined ? <span className="leaf-m-input__suffix">{suffix}</span> : null}
    </div>
  );
});
