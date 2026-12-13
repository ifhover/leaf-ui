import type { CSSProperties, ReactNode } from 'react';

/** 头像尺寸规格或像素数值 */
export type AvatarSize = 'sm' | 'md' | 'lg' | number;

/** 头像形状 */
export type AvatarShape = 'circle' | 'square';

export interface AvatarProps {
  /** 图片地址 */
  src?: string;
  /** 图片替代文本 */
  alt?: string;
  /** 尺寸规格（sm=32 / md=40 / lg=52 或自定义像素值），默认 md */
  size?: AvatarSize;
  /** 形状：circle 圆形（默认）或 square 圆角方形 */
  shape?: AvatarShape;
  /** 无图片或加载失败时的自定义回退图标 */
  icon?: ReactNode;
  /** 无图片或加载失败时的回退内容（优先于 children 与默认图标） */
  fallback?: ReactNode;
  /** 首字母或名称缩写回退内容 */
  children?: ReactNode;
  /** 图片加载失败回调 */
  onError?: () => void;
  className?: string;
  style?: CSSProperties;
}
