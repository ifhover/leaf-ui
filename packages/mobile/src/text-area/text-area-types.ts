import type { ChangeEvent, TextareaHTMLAttributes } from 'react';

/** 多行文本框外观形态：plain 为无边框透明行内态，filled 为浅灰圆角填充态 */
export type TextAreaVariant = 'plain' | 'filled';

/** 自动增高配置 */
export type TextAreaAutoSize = boolean | { minRows?: number; maxRows?: number };

/** 校验状态 */
export type TextAreaStatus = 'default' | 'error';

export interface TextAreaProps
  extends Omit<TextareaHTMLAttributes<HTMLTextAreaElement>, 'value' | 'defaultValue' | 'onChange'> {
  /** 受控文本值 */
  value?: string;
  /** 默认文本值 */
  defaultValue?: string;
  /** 内容变化或清空时触发 */
  onChange?: (value: string, event?: ChangeEvent<HTMLTextAreaElement>) => void;
  /** 点击清空按钮回调 */
  onClear?: () => void;
  /** 外观形态，默认 plain 无边框 */
  variant?: TextAreaVariant;
  /** 默认可见行数 */
  rows?: number;
  /** 是否根据内容自动调整高度 */
  autoSize?: TextAreaAutoSize;
  /** 是否展示一键清空按钮 */
  clearable?: boolean;
  /** 是否展示当前字数统计 */
  showCount?: boolean;
  /** 校验状态 */
  status?: TextAreaStatus;
}
