import type { CSSProperties, ReactNode } from 'react';

export interface SkeletonParagraphProps {
  /** 段落行数，默认 3 */
  rows?: number;
  /** 是否启用柔和呼吸闪烁动画，默认 true */
  animated?: boolean;
  /** 单行骨架高度（px 或 CSS 长度） */
  lineHeight?: number | string;
  className?: string;
  style?: CSSProperties;
}

export interface SkeletonProps {
  /** 是否启用柔和呼吸闪烁动画，默认 true */
  animated?: boolean;
  /** 是否处于加载骨架态；传入 false 时渲染真实 children 内容，默认 true */
  loading?: boolean;
  /** 段落占位行数，默认 3 */
  rows?: number;
  /** 是否展示标题占位条，默认 true */
  title?: boolean;
  /** 是否展示左侧圆形头像占位，默认 false */
  avatar?: boolean;
  /** 是否使用更大圆角，默认 true */
  round?: boolean;
  /** loading 为 false 时渲染的真实内容 */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
