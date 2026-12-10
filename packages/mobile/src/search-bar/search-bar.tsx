import { ChevronDown, Search } from 'lucide-react';
import { type FormEvent, forwardRef, type MouseEvent, useEffect, useRef, useState } from 'react';
import { Input } from '../input';
import { Picker } from '../picker';
import type { PickerOption, PickerOptionValue } from '../picker/picker-types';
import type { SearchBarProps, SearchBarScopeOption } from './search-bar-types';

/**
 * 移动端顶部搜索栏（SearchBar）。
 * 复用填充式无边框 Input，聚焦/失焦不改变外部宽度；支持在搜索图标后内嵌前置选项（点击弹出 Picker）、
 * 框内尾插槽 suffix、外部固定 left/action 操作区及只读点击跳转模式。
 */
export const SearchBar = forwardRef<HTMLInputElement, SearchBarProps>(function SearchBar(
  {
    value,
    defaultValue = '',
    onChange,
    onSearch,
    onCancel,
    onClear,
    onFocus,
    onBlur,
    placeholder,
    showCancel = false,
    shape = 'pill',
    clearable,
    icon,
    scopeOptions,
    scopeValue,
    defaultScopeValue,
    scopeLabel,
    scopeTitle = '选择搜索类型',
    onScopeChange,
    onScopeClick,
    suffix,
    left,
    action,
    readOnly = false,
    autoFocus = false,
    onClick,
    disabled = false,
    maxLength,
    className,
    style,
  },
  ref,
) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [internalScopeValue, setInternalScopeValue] = useState<PickerOptionValue | undefined>(
    () => {
      if (defaultScopeValue !== undefined) return defaultScopeValue;
      return scopeOptions?.find((item) => !item.disabled)?.value ?? scopeOptions?.[0]?.value;
    },
  );
  const [pickerOpen, setPickerOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const innerRef = useRef<HTMLInputElement | null>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;

  const hasScopeOptions = Boolean(scopeOptions && scopeOptions.length > 0);
  const isScopeControlled = scopeValue !== undefined;
  const rawScopeValue = isScopeControlled ? scopeValue : internalScopeValue;
  const activeScopeOption = hasScopeOptions
    ? (scopeOptions?.find((item) => item.value === rawScopeValue) ??
      scopeOptions?.find((item) => !item.disabled) ??
      scopeOptions?.[0])
    : undefined;
  const activeScopeValue = activeScopeOption?.value;
  const showScopeTrigger = hasScopeOptions || scopeLabel !== undefined;
  const resolvedScopeLabel = scopeLabel ?? activeScopeOption?.label ?? '';

  const resolvedPlaceholder = placeholder ?? activeScopeOption?.placeholder ?? '搜索';
  const showInternalClear = readOnly ? false : (clearable ?? Boolean(showCancel));
  const showReadonlyMask = readOnly && Boolean(onClick) && !disabled;

  useEffect(() => {
    if (autoFocus && !readOnly && !disabled) {
      innerRef.current?.focus();
    }
  }, [autoFocus, readOnly, disabled]);

  const setMergedRef = (node: HTMLInputElement | null) => {
    innerRef.current = node;
    if (typeof ref === 'function') {
      ref(node);
    } else if (ref) {
      ref.current = node;
    }
  };

  const handleChange = (nextValue: string) => {
    if (!isControlled) {
      setInternalValue(nextValue);
    }
    onChange?.(nextValue);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (readOnly) return;
    if (activeScopeValue !== undefined) {
      onSearch?.(currentValue, activeScopeValue);
      return;
    }
    onSearch?.(currentValue);
  };

  const handleClear = () => {
    onClear?.();
    if (showCancel) {
      onCancel?.();
    }
  };

  const handleScopeTriggerClick = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (disabled) return;
    onScopeClick?.();
    if (hasScopeOptions) {
      setPickerOpen(true);
    }
  };

  const handleScopeConfirm = (
    values: PickerOptionValue[],
    selectedOptions: Array<PickerOption | undefined>,
  ) => {
    const nextValue = values[0];
    if (nextValue === undefined) return;
    if (!isScopeControlled) {
      setInternalScopeValue(nextValue);
    }
    const matched =
      scopeOptions?.find((item) => item.value === nextValue) ??
      (selectedOptions[0] as SearchBarScopeOption | undefined);
    onScopeChange?.(nextValue, matched);
  };

  const baseIconNode = icon !== undefined ? icon : <Search size={16} aria-hidden="true" />;
  const prefixNode = showScopeTrigger ? (
    <span className="leaf-m-search-bar__prefix">
      {baseIconNode ? <span className="leaf-m-search-bar__icon">{baseIconNode}</span> : null}
      <button
        type="button"
        className="leaf-m-search-bar__scope"
        disabled={disabled}
        aria-haspopup={hasScopeOptions ? 'dialog' : undefined}
        aria-expanded={hasScopeOptions ? pickerOpen : undefined}
        onClick={handleScopeTriggerClick}
      >
        <span className="leaf-m-search-bar__scope-label">{resolvedScopeLabel}</span>
        <ChevronDown
          size={13}
          strokeWidth={2}
          className="leaf-m-search-bar__scope-arrow"
          data-open={pickerOpen ? 'true' : undefined}
          aria-hidden="true"
        />
      </button>
      <span className="leaf-m-search-bar__divider" aria-hidden="true" />
    </span>
  ) : (
    baseIconNode
  );

  const classes = [
    'leaf-m-search-bar',
    shape === 'pill' ? 'leaf-m-search-bar--pill' : '',
    focused ? 'leaf-m-search-bar--focused' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const fieldClasses = [
    'leaf-m-search-bar__field',
    readOnly ? 'leaf-m-search-bar__field--readonly' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <>
      <form className={classes} style={style} aria-label="搜索" onSubmit={handleSubmit}>
        {left !== undefined && left !== null ? (
          <div className="leaf-m-search-bar__left">{left}</div>
        ) : null}

        <div className={fieldClasses}>
          <Input
            ref={setMergedRef}
            variant="filled"
            type="search"
            enterKeyHint="search"
            value={currentValue}
            onChange={handleChange}
            onClear={handleClear}
            clearable={showInternalClear}
            disabled={disabled}
            readOnly={readOnly}
            tabIndex={showReadonlyMask ? -1 : undefined}
            maxLength={maxLength}
            placeholder={resolvedPlaceholder}
            className="leaf-m-search-bar__input"
            prefix={prefixNode ?? undefined}
            suffix={suffix}
            onClick={showReadonlyMask ? () => onClick?.() : undefined}
            onFocus={() => {
              setFocused(true);
              onFocus?.();
            }}
            onBlur={() => {
              setFocused(false);
              onBlur?.();
            }}
          />
          {showReadonlyMask ? (
            <button
              type="button"
              className="leaf-m-search-bar__readonly-mask"
              aria-label={resolvedPlaceholder}
              onClick={onClick}
            />
          ) : null}
        </div>

        {action !== undefined && action !== null ? (
          <div className="leaf-m-search-bar__action">{action}</div>
        ) : null}
      </form>

      {hasScopeOptions ? (
        <Picker
          open={pickerOpen}
          title={scopeTitle}
          options={scopeOptions}
          value={activeScopeValue !== undefined ? [activeScopeValue] : undefined}
          onClose={() => setPickerOpen(false)}
          onConfirm={handleScopeConfirm}
        />
      ) : null}
    </>
  );
});
