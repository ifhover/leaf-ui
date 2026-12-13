import { Loader2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import type { SpinLoadingProps, SpinLoadingSize } from './spin-loading-types';

const SIZE_MAP: Record<Exclude<SpinLoadingSize, number>, number> = {
  sm: 16,
  md: 22,
  lg: 30,
};

/**
 * 移动端通用旋转加载指示器（SpinLoading）。
 * 支持预设尺寸或自定义像素大小、主色或自定义色、行内/纵向提示文案，并遵守减少动态效果偏好。
 */
export function SpinLoading({
  size = 'md',
  color,
  label,
  vertical = false,
  className,
  style,
}: SpinLoadingProps) {
  const iconSize = typeof size === 'number' ? size : SIZE_MAP[size];
  const classes = [
    'leaf-m-spin-loading',
    typeof size === 'string' ? `leaf-m-spin-loading--${size}` : '',
    vertical ? 'leaf-m-spin-loading--vertical' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const rootStyle: CSSProperties = {
    ...(color ? { color } : {}),
    ...style,
  };

  const hasLabel = label !== undefined && label !== null && label !== '';

  return (
    <span
      role="status"
      aria-live="polite"
      aria-label={!hasLabel ? '加载中' : undefined}
      className={classes}
      style={rootStyle}
    >
      <Loader2
        className="leaf-m-spin-loading__icon"
        size={iconSize}
        strokeWidth={2.1}
        aria-hidden="true"
      />
      {hasLabel ? <span className="leaf-m-spin-loading__label">{label}</span> : null}
    </span>
  );
}
