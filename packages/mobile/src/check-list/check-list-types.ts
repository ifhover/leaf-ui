import type { CSSProperties, ReactNode } from 'react';
import type { FormSurface } from '../form/form-context';

export type CheckListValue = string | number;

export interface CheckListProps {
  /** 受控选中值数组 */
  value?: readonly CheckListValue[];
  /** 默认选中值数组 */
  defaultValue?: readonly CheckListValue[];
  /** 选中项变化回调 */
  onChange?: (value: CheckListValue[]) => void;
  /** 是否开启多选，默认 false 单选 */
  multiple?: boolean;
  /** 卡片表面背景风格：white 适配灰底页，muted 适配白底页 */
  surface?: FormSurface;
  /** 是否使用圆角内嵌卡片形态，默认 true */
  inset?: boolean;
  /** 禁用整个选择列表 */
  disabled?: boolean;
  /** 只读态 */
  readOnly?: boolean;
  /** 自定义选中勾选图标 */
  activeIcon?: ReactNode;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface CheckListItemProps {
  /** 选项唯一值 */
  value: CheckListValue;
  /** 主标题文案（未传 children 时生效） */
  title?: ReactNode;
  /** 辅助说明文案 */
  description?: ReactNode;
  /** 左侧前置图标或头像 */
  prefix?: ReactNode;
  /** 右侧勾选图标前的附加内容 */
  extra?: ReactNode;
  /** 禁用当前行 */
  disabled?: boolean;
  /** 只读当前行 */
  readOnly?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
