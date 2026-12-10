import type { ReactNode } from 'react';

export type PickerOptionValue = string | number;

export interface PickerOption {
  /** 展示文本或节点 */
  label: ReactNode;
  /** 选项唯一值 */
  value: PickerOptionValue;
  /** 行内右侧精巧辅助标注 */
  hint?: ReactNode;
  /** 是否禁用 */
  disabled?: boolean;
}

export type PickerColumn = readonly PickerOption[];
