import { X } from 'lucide-react';
import type { MouseEvent } from 'react';
import type { TagProps } from './tag-types';

/**
 * 移动端标签（Tag）。
 * 支持语义色调、实心/浅底/描边风格、胶囊/圆角形态与可关闭交互；严格避免嵌套 button。
 */
export function Tag({
  children,
  tone = 'neutral',
  variant = 'soft',
  shape = 'rounded',
  size = 'md',
  icon,
  closable = false,
  onClose,
  closeAriaLabel = '关闭标签',
  onClick,
  className,
  style,
}: TagProps) {
  const classes = [
    'leaf-m-tag',
    `leaf-m-tag--${tone}`,
    `leaf-m-tag--${variant}`,
    `leaf-m-tag--${shape}`,
    `leaf-m-tag--${size}`,
    onClick ? 'leaf-m-tag--interactive' : '',
    closable ? 'leaf-m-tag--closable' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const handleClose = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onClose?.(event);
  };

  const innerContent = (
    <>
      {icon !== undefined && icon !== null && icon !== false ? (
        <span className="leaf-m-tag__icon" aria-hidden="true">
          {icon}
        </span>
      ) : null}
      <span className="leaf-m-tag__text">{children}</span>
    </>
  );

  // 仅点击整体、无独立关闭按钮时直接渲染单 button，兼顾键盘聚焦与整块点击热区
  if (onClick && !closable) {
    return (
      <button
        type="button"
        className={classes}
        style={style}
        data-tone={tone}
        data-variant={variant}
        data-shape={shape}
        data-size={size}
        onClick={onClick}
      >
        {innerContent}
      </button>
    );
  }

  return (
    <span
      className={classes}
      style={style}
      data-tone={tone}
      data-variant={variant}
      data-shape={shape}
      data-size={size}
      data-closable={closable ? 'true' : undefined}
    >
      {onClick ? (
        <button type="button" className="leaf-m-tag__trigger" onClick={onClick}>
          {innerContent}
        </button>
      ) : (
        innerContent
      )}
      {closable ? (
        <button
          type="button"
          className="leaf-m-tag__close"
          aria-label={closeAriaLabel}
          onClick={handleClose}
        >
          <X size={size === 'sm' ? 10 : 11} strokeWidth={2.2} aria-hidden="true" />
        </button>
      ) : null}
    </span>
  );
}
