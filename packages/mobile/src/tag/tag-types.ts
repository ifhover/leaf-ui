import type { CSSProperties, MouseEvent, ReactNode } from 'react';

/** 标签语义色调 */
export type TagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger';

/** 标签外观风格：soft 浅底色、solid 实心高亮、outline 细边框描边 */
export type TagVariant = 'soft' | 'solid' | 'outline';

/** 标签圆角形态：rounded 圆角矩形、pill 全胶囊 */
export type TagShape = 'rounded' | 'pill';

/** 标签尺寸：sm 紧凑行内标签、md 标准可交互标签 */
export type TagSize = 'sm' | 'md';

export interface TagProps {
  /** 标签内容 */
  children?: ReactNode;
  /** 语义色调，默认 neutral */
  tone?: TagTone;
  /** 视觉风格，默认 soft */
  variant?: TagVariant;
  /** 圆角形态，默认 rounded */
  shape?: TagShape;
  /** 尺寸规格，默认 md */
  size?: TagSize;
  /** 左侧前置图标 */
  icon?: ReactNode;
  /** 是否显示关闭按钮 */
  closable?: boolean;
  /** 点击关闭按钮触发 */
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
  /** 关闭按钮无障碍标签，默认「关闭标签」 */
  closeAriaLabel?: string;
  /** 点击标签主体触发 */
  onClick?: (event: MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  style?: CSSProperties;
}
