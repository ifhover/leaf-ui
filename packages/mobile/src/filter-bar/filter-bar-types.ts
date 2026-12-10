import type { CSSProperties, ReactNode } from 'react';

/** 单个筛选栏触发按钮配置 */
export interface FilterBarItem {
  key: string;
  /** 按钮文案 */
  label: ReactNode;
  /** 是否处于已激活（已选中筛选项）状态 */
  active?: boolean;
  /** 面板当前是否处于展开态（控制默认箭头旋转提示） */
  open?: boolean;
  /** 已选条件计数角标（大于 0 时渲染为 "(N)"） */
  badge?: number;
  /** 自定义图标；传入 null 时隐藏图标，不传则渲染默认下拉箭头 */
  icon?: ReactNode | null;
  /** 图标相对文字位置，默认 right */
  iconPosition?: 'left' | 'right';
  /** 是否禁用当前按钮 */
  disabled?: boolean;
  /** 点击按钮回调 */
  onClick?: () => void;
}

/** 已选筛选条件标签条目 */
export interface FilterBarTagItem {
  key: string;
  label: ReactNode;
  /** 单独点击移除回调 */
  onRemove?: () => void;
}

export interface FilterBarTagsProps {
  /** 已选条件列表 */
  tags: readonly FilterBarTagItem[];
  /** 移除单条条件回调（优先级低于条目自身的 tag.onRemove，若未传 tag.onRemove 则调用此回调） */
  onRemove?: (key: string) => void;
  /** 点击右侧固定清空按钮回调 */
  onClear?: () => void;
  /** 清空按钮文案，默认「清空」 */
  clearText?: ReactNode;
  /** 是否渲染右侧固定清空按钮；默认在传入 onClear 时显示 */
  showClear?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface FilterBarProps {
  /** 顶部筛选按钮集合 */
  items: readonly FilterBarItem[];
  /** 已选条件列表（非空时自动在下方渲染横向可滚标签条） */
  tags?: readonly FilterBarTagItem[];
  /** 移除单条已选条件回调 */
  onRemoveTag?: (key: string) => void;
  /** 点击右侧固定清空按钮回调 */
  onClearTags?: () => void;
  /** 清空按钮文案，默认「清空」 */
  clearText?: ReactNode;
  /** 是否显示底部细分割线，默认 false */
  bordered?: boolean;
  /** 底部标签区扩展属性 */
  tagsAriaLabel?: string;
  className?: string;
  style?: CSSProperties;
}
