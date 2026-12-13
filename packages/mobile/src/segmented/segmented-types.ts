import type { CSSProperties, ReactNode } from 'react';

/** 分段控制器选项值类型 */
export type SegmentedValue = string | number;

/** 分段控制器尺寸规格 */
export type SegmentedSize = 'sm' | 'md';

/** 单个分段选项配置 */
export interface SegmentedOption<T extends SegmentedValue = SegmentedValue> {
  /** 选项展示文案或节点 */
  label: ReactNode;
  /** 选项唯一值 */
  value: T;
  /** 是否禁用该选项 */
  disabled?: boolean;
}

export interface SegmentedProps<T extends SegmentedValue = SegmentedValue> {
  /** 选项列表 */
  options: readonly SegmentedOption<T>[];
  /** 受控当前选中值 */
  value?: T;
  /** 非受控默认选中值 */
  defaultValue?: T;
  /** 选中值变化回调 */
  onChange?: (value: T) => void;
  /** 尺寸规格，默认 md */
  size?: SegmentedSize;
  /** 是否通栏均分宽度 */
  block?: boolean;
  /** 是否全局禁用 */
  disabled?: boolean;
  /** 无障碍名称 */
  'aria-label'?: string;
  className?: string;
  style?: CSSProperties;
}
