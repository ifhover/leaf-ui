import { User } from 'lucide-react';
import { type CSSProperties, useState } from 'react';
import type { AvatarProps, AvatarSize } from './avatar-types';

const ICON_SIZES: Record<Exclude<AvatarSize, number>, number> = {
  sm: 15,
  md: 18,
  lg: 22,
};

/**
 * 移动端头像组件（Avatar）。
 * 支持图片展示、加载失败自动回退首字母/自定义节点/默认用户图标，以及多种尺寸与圆/方形外观。
 */
export function Avatar({
  src,
  alt,
  size = 'md',
  shape = 'circle',
  icon,
  fallback,
  children,
  onError,
  className,
  style,
}: AvatarProps) {
  const [failedSrc, setFailedSrc] = useState<string | undefined>(undefined);
  const imgFailed = Boolean(src) && failedSrc === src;
  const showImage = Boolean(src) && !imgFailed;
  const iconSize =
    typeof size === 'number' ? Math.max(12, Math.round(size * 0.45)) : ICON_SIZES[size];

  const fallbackNode =
    fallback !== undefined ? (
      fallback
    ) : children !== undefined && children !== null ? (
      children
    ) : icon !== undefined ? (
      icon
    ) : (
      <User size={iconSize} strokeWidth={1.9} aria-hidden="true" />
    );

  const classes = [
    'leaf-m-avatar',
    typeof size === 'string' ? `leaf-m-avatar--${size}` : '',
    `leaf-m-avatar--${shape}`,
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const customSizeStyle: CSSProperties | undefined =
    typeof size === 'number'
      ? {
          width: `${size}px`,
          height: `${size}px`,
          fontSize: `${Math.max(11, Math.round(size * 0.36))}px`,
        }
      : undefined;

  return (
    <span className={classes} data-shape={shape} style={{ ...customSizeStyle, ...style }}>
      {showImage ? (
        <img
          src={src}
          alt={alt ?? ''}
          className="leaf-m-avatar__img"
          onError={() => {
            setFailedSrc(src);
            onError?.();
          }}
        />
      ) : alt ? (
        <span className="leaf-m-avatar__fallback" role="img" aria-label={alt}>
          {fallbackNode}
        </span>
      ) : (
        <span className="leaf-m-avatar__fallback">{fallbackNode}</span>
      )}
    </span>
  );
}
