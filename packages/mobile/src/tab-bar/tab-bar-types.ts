import type { CSSProperties, ReactNode } from 'react';

/** 底部导航栏单项配置 */
export interface TabBarItem {
  key: string;
  /** 标签文案 */
  title: ReactNode;
  /** 默认状态图标 */
  icon: ReactNode;
  /** 选中状态图标，未传时复用 icon */
  activeIcon?: ReactNode;
  /** 可选徽标（true 显示红点，数字 > 99 自动展示 99+） */
  badge?: boolean | number | string;
  /** 是否禁用点击 */
  disabled?: boolean;
}

export interface TabBarProps {
  /** 导航项列表 */
  items: readonly TabBarItem[];
  /** 受控选中 key */
  activeKey?: string;
  /** 默认选中 key */
  defaultActiveKey?: string;
  /** 切换选中项回调 */
  onChange?: (key: string) => void;
  /** 是否固定悬浮于屏幕底部，默认 false */
  fixed?: boolean;
  /** 是否自动适配底部安全区，默认 true */
  safeArea?: boolean;
  /** 是否展示顶部细分割线，默认 true */
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
}
