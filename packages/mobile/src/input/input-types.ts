import type { ChangeEvent, InputHTMLAttributes, ReactNode } from 'react';

/** 输入框外观形态：plain 为无边框透明行内态，filled 为浅灰圆角填充态 */
export type InputVariant = 'plain' | 'filled';

/** 输入框内容对齐方式 */
export type InputAlign = 'left' | 'center' | 'right';

/** 输入框校验状态 */
export type InputStatus = 'default' | 'error';

export interface InputProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'value' | 'defaultValue' | 'onChange' | 'prefix' | 'size'
  > {
  /** 受控输入值 */
  value?: string;
  /** 默认输入值 */
  defaultValue?: string;
  /** 输入内容变更回调 */
  onChange?: (value: string, event?: ChangeEvent<HTMLInputElement>) => void;
  /** 点击清空按钮回调 */
  onClear?: () => void;
  /** 是否显示一键清空按钮 */
  clearable?: boolean;
  /** 是否显示密码可见性切换按钮 */
  showPasswordToggle?: boolean;
  /** 前置内容（图标或前缀文案） */
  prefix?: ReactNode;
  /** 后置内容（单位、验证码按钮等） */
  suffix?: ReactNode;
  /** 外观形态：默认 plain 无边框；独立使用场景可传 filled 启用浅灰圆角填充 */
  variant?: InputVariant;
  /** 文本对齐方式；位于 FormItem 内时默认继承表单 align */
  align?: InputAlign;
  /** 校验状态 */
  status?: InputStatus;
  /** 是否展示当前字数统计 */
  showCount?: boolean;
}
