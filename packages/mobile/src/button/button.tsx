import { Loader2 } from 'lucide-react';
import { forwardRef } from 'react';
import type { ButtonProps } from './button-types';

/**
 * 移动端触控按钮。
 * 统一采用全胶囊圆角造型，支持五种视觉变体、三档高度、通栏及带渐隐渐显过渡的防连点加载态。
 */
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  {
    type = 'button',
    variant = 'primary',
    size = 'md',
    block = false,
    loading = false,
    loadingText,
    icon,
    trailingIcon,
    disabled = false,
    className,
    children,
    ...restProps
  },
  ref,
) {
  const isDisabled = disabled || loading;
  const classes = [
    'leaf-m-button',
    `leaf-m-button--${variant}`,
    `leaf-m-button--${size}`,
    block ? 'leaf-m-button--block' : '',
    loading ? 'leaf-m-button--loading' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const loadingContent = loadingText !== undefined ? loadingText : children;

  return (
    <button
      {...restProps}
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading || undefined}
      data-variant={variant}
      data-size={size}
      className={classes}
    >
      <span className="leaf-m-button__inner">
        <span
          className="leaf-m-button__layer"
          data-active={loading ? 'false' : 'true'}
          aria-hidden={loading || undefined}
        >
          {icon !== undefined ? <span className="leaf-m-button__icon">{icon}</span> : null}
          {children !== undefined && children !== null ? (
            <span className="leaf-m-button__content">{children}</span>
          ) : null}
          {trailingIcon !== undefined ? (
            <span className="leaf-m-button__icon leaf-m-button__icon--trailing">
              {trailingIcon}
            </span>
          ) : null}
        </span>

        <span
          className="leaf-m-button__layer"
          data-active={loading ? 'true' : 'false'}
          aria-hidden={!loading || undefined}
        >
          <Loader2 className="leaf-m-button__spinner" size={16} aria-hidden="true" />
          {loadingContent !== undefined && loadingContent !== null ? (
            <span className="leaf-m-button__content">{loadingContent}</span>
          ) : null}
        </span>
      </span>
    </button>
  );
});
