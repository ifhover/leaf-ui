import { Search } from 'lucide-react';
import { type FormEvent, forwardRef, useRef, useState } from 'react';
import { Input } from '../input';
import type { SearchBarProps } from './search-bar-types';

/**
 * 移动端顶部搜索栏（SearchBar）。
 * 复用填充式无边框 Input，聚焦/失焦不改变外部宽度；当显式启用 showCancel 且存在输入内容时在框内右侧展示清除图标。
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
    placeholder = '搜索',
    showCancel = false,
    shape = 'pill',
    clearable,
    icon,
    disabled = false,
    maxLength,
    className,
    style,
  },
  ref,
) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [focused, setFocused] = useState(false);
  const innerRef = useRef<HTMLInputElement | null>(null);

  const isControlled = value !== undefined;
  const currentValue = isControlled ? value : internalValue;
  const showInternalClear = clearable ?? Boolean(showCancel);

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
    onSearch?.(currentValue);
  };

  const handleClear = () => {
    onClear?.();
    if (showCancel) {
      onCancel?.();
    }
  };

  const classes = [
    'leaf-m-search-bar',
    shape === 'pill' ? 'leaf-m-search-bar--pill' : '',
    focused ? 'leaf-m-search-bar--focused' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <form className={classes} style={style} aria-label="搜索" onSubmit={handleSubmit}>
      <div className="leaf-m-search-bar__field">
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
          maxLength={maxLength}
          placeholder={placeholder}
          className="leaf-m-search-bar__input"
          prefix={icon !== undefined ? icon : <Search size={16} aria-hidden="true" />}
          onFocus={() => {
            setFocused(true);
            onFocus?.();
          }}
          onBlur={() => {
            setFocused(false);
            onBlur?.();
          }}
        />
      </div>
    </form>
  );
});
