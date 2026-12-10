import type { CSSProperties, ReactNode } from 'react';

export type SelectorValue = string | number;

/** 选择器标签项 */
export interface SelectorOption<T extends SelectorValue = SelectorValue> {
  label: ReactNode;
  value: T;
  /** 可选描述文案 */
  description?: ReactNode;
  /** 禁用该选项 */
  disabled?: boolean;
}

/** 标签外形：rounded 为圆角矩形块，pill 为流式胶囊 */
export type SelectorShape = 'rounded' | 'pill';

export interface SelectorProps<T extends SelectorValue = SelectorValue> {
  /** 选项配置列表 */
  options: readonly SelectorOption<T>[];
  /** 受控选中值数组 */
  value?: readonly T[];
  /** 默认选中值数组 */
  defaultValue?: readonly T[];
  /** 选中项变化回调 */
  onChange?: (value: T[], selectedOptions: SelectorOption<T>[]) => void;
  /** 是否多选，默认 false 单选 */
  multiple?: boolean;
  /** 每行列数；设为 0 时自适应流式换行排布，默认 3 */
  columns?: number;
  /** 标签外观形态 */
  shape?: SelectorShape;
  /** 选中项右下角是否展示勾选角标，默认 true */
  showCheckMark?: boolean;
  /** 全局禁用 */
  disabled?: boolean;
  className?: string;
  style?: CSSProperties;
}
