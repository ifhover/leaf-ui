import type { CSSProperties, ReactNode } from 'react';

/** 复选框选项值类型 */
export type CheckboxValue = string | number;

/** 复选框尺寸 */
export type CheckboxSize = 'sm' | 'md';

/** 复选框造型 */
export type CheckboxShape = 'circle' | 'rounded';

/** 复选框组排列方向 */
export type CheckboxGroupDirection = 'horizontal' | 'vertical';

export interface CheckboxProps {
  /** 受控选中状态 */
  checked?: boolean;
  /** 非受控默认选中状态 */
  defaultChecked?: boolean;
  /** 半选态（常用于顶部全选控制） */
  indeterminate?: boolean;
  /** 是否禁用 */
  disabled?: boolean;
  /** 尺寸规格，默认 md */
  size?: CheckboxSize;
  /** 图标造型：circle 圆形（默认）或 rounded 圆角方形 */
  shape?: CheckboxShape;
  /** 在 CheckboxGroup 中使用时的选项唯一值 */
  value?: CheckboxValue;
  /** 选中状态变化回调 */
  onChange?: (checked: boolean) => void;
  /** 标签文本 */
  children?: ReactNode;
  /** 无文本标签时的无障碍名称 */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
}

export interface CheckboxGroupOption {
  /** 选项标签 */
  label: ReactNode;
  /** 选项值 */
  value: CheckboxValue;
  /** 是否禁用该选项 */
  disabled?: boolean;
}

export interface CheckboxGroupProps {
  /** 受控选中值数组 */
  value?: readonly CheckboxValue[];
  /** 非受控默认选中值数组 */
  defaultValue?: readonly CheckboxValue[];
  /** 选中值数组变化回调 */
  onChange?: (values: CheckboxValue[]) => void;
  /** 快捷选项列表（与手动组合 <Checkbox> 二选一） */
  options?: readonly CheckboxGroupOption[];
  /** 全局禁用 */
  disabled?: boolean;
  /** 统一尺寸 */
  size?: CheckboxSize;
  /** 统一造型 */
  shape?: CheckboxShape;
  /** 排列方向，默认 vertical */
  direction?: CheckboxGroupDirection;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
