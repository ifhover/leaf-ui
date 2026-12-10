import { Loader2 } from 'lucide-react';
import { forwardRef, useState } from 'react';
import { useFormItemContext } from '../form/form-context';
import type { SwitchProps } from './switch-types';

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * 移动端触控开关（Switch）。
 * 支持受控/非受控模式、异步 Promise 切换加载锁定及 FormItem 上下文联动。
 */
export const Switch = forwardRef<HTMLButtonElement, SwitchProps>(function Switch(
  {
    checked,
    defaultChecked = false,
    onChange,
    loading = false,
    disabled,
    size = 'md',
    id,
    className,
    style,
    ...restProps
  },
  ref,
) {
  const formItemContext = useFormItemContext();
  const [internalChecked, setInternalChecked] = useState(defaultChecked);
  const [pending, setPending] = useState(false);

  const isControlled = checked !== undefined;
  const activeChecked = isControlled ? checked : internalChecked;

  const resolvedDisabled = disabled ?? formItemContext?.disabled ?? false;
  const resolvedReadOnly = formItemContext?.readOnly ?? false;
  const isLoading = loading || pending;
  const isLocked = resolvedDisabled || resolvedReadOnly || isLoading;
  const resolvedId = id ?? formItemContext?.inputId;

  const handleToggle = async () => {
    if (isLocked) return;
    const nextChecked = !activeChecked;
    const result = onChange?.(nextChecked);

    if (isPromiseLike(result)) {
      setPending(true);
      try {
        await result;
        if (!isControlled) {
          setInternalChecked(nextChecked);
        }
      } catch {
        // 异步异常时维持原状态并解锁交互
      } finally {
        setPending(false);
      }
      return;
    }

    if (!isControlled) {
      setInternalChecked(nextChecked);
    }
  };

  const classes = [
    'leaf-m-switch',
    `leaf-m-switch--${size}`,
    activeChecked ? 'leaf-m-switch--checked' : '',
    isLoading ? 'leaf-m-switch--loading' : '',
    resolvedDisabled ? 'leaf-m-switch--disabled' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      {...restProps}
      ref={ref}
      id={resolvedId}
      type="button"
      role="switch"
      aria-checked={activeChecked}
      aria-busy={isLoading || undefined}
      disabled={resolvedDisabled || isLoading}
      data-checked={activeChecked ? 'true' : undefined}
      data-loading={isLoading ? 'true' : undefined}
      data-size={size}
      className={classes}
      style={style}
      onClick={() => void handleToggle()}
    >
      <span className="leaf-m-switch__thumb">
        {isLoading ? (
          <Loader2
            className="leaf-m-switch__spinner"
            size={size === 'sm' ? 10 : 12}
            aria-hidden="true"
          />
        ) : null}
      </span>
    </button>
  );
});
