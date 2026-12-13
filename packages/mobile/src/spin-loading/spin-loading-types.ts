import type { CSSProperties, ReactNode } from 'react';

/** 加载指示器尺寸规格或像素数值 */
export type SpinLoadingSize = 'sm' | 'md' | 'lg' | number;

export interface SpinLoadingProps {
  /** 图标尺寸，默认 md（sm=16 / md=22 / lg=30 或直接传 px 数值） */
  size?: SpinLoadingSize;
  /** 自定义图标与文字颜色 */
  color?: string;
  /** 辅助加载提示文案 */
  label?: ReactNode;
  /** 是否纵向排列（图标在上、文案在下），默认 false */
  vertical?: boolean;
  className?: string;
  style?: CSSProperties;
}
