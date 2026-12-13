import type { CSSProperties, ReactNode } from 'react';

/** 轻提示内置图标或自定义节点 */
export type ToastIcon = 'success' | 'fail' | 'loading' | ReactNode;

/** 轻提示展示位置 */
export type ToastPosition = 'top' | 'center' | 'bottom';

export interface ToastProps {
  /** 是否显示轻提示 */
  open: boolean;
  /** 提示文案或节点 */
  content?: ReactNode;
  /** 提示图标 */
  icon?: ToastIcon;
  /** 屏幕垂直位置 */
  position?: ToastPosition;
  /** 显示期间是否禁止点击底层页面 */
  forbidClick?: boolean;
  /** 退出动画结束后回调 */
  afterClose?: () => void;
  /** 自定义挂载容器 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

export interface ToastOptions extends Omit<ToastProps, 'open' | 'afterClose'> {
  /** 自动关闭时长（ms）；设为 0 时不自动关闭 */
  duration?: number;
  /** 关闭时回调 */
  onClose?: () => void;
}

export interface ToastHandler {
  /** 提前关闭当前提示 */
  close: () => void;
}

export interface MobileToastApi {
  show: (options: ReactNode | ToastOptions) => ToastHandler;
  success: (options: ReactNode | ToastOptions) => ToastHandler;
  fail: (options: ReactNode | ToastOptions) => ToastHandler;
  loading: (options: ReactNode | ToastOptions) => ToastHandler;
  clear: () => void;
}

export interface MobileToastProviderProps {
  children?: ReactNode;
}
