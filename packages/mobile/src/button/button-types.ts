import type { ButtonHTMLAttributes, ReactNode } from 'react';

/** 移动端按钮视觉变体 */
export type MobileButtonVariant = 'primary' | 'secondary' | 'soft' | 'danger' | 'ghost';

/** 移动端按钮尺寸 */
export type MobileButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type'> {
  /** 原生按钮类型，默认 button */
  type?: 'button' | 'submit' | 'reset';
  /** 视觉风格 */
  variant?: MobileButtonVariant;
  /** 尺寸规格 */
  size?: MobileButtonSize;
  /** 是否通栏撑满父容器 */
  block?: boolean;
  /** 加载中状态（自动禁用防止重复点击，切换时带文案渐隐渐显） */
  loading?: boolean;
  /** 加载中替换文案，未传时保留原 children */
  loadingText?: ReactNode;
  /** 前置图标 */
  icon?: ReactNode;
  /** 后置图标 */
  trailingIcon?: ReactNode;
}
