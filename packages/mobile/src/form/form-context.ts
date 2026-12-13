import { createContext, useContext } from 'react';

/** 表单卡片表面风格：white 为白底卡片（适配灰底页面），muted 为灰底卡片（适配白底页面） */
export type FormSurface = 'white' | 'muted';

/** 表单项标签排布方式 */
export type FormLayout = 'horizontal' | 'vertical';

/** 表单内容对齐方向 */
export type FormAlign = 'left' | 'right';

export interface FormContextValue {
  surface: FormSurface;
  layout: FormLayout;
  labelWidth: number | string;
  align: FormAlign;
  inset: boolean;
  bordered: boolean;
  disabled: boolean;
  readOnly: boolean;
  requiredMark: boolean;
}

export interface FormItemContextValue {
  inFormItem: boolean;
  clickable?: boolean;
  align: FormAlign;
  error: boolean;
  disabled: boolean;
  readOnly: boolean;
  inputId?: string;
}

export const DEFAULT_FORM_CONTEXT: FormContextValue = {
  surface: 'white',
  layout: 'horizontal',
  labelWidth: 'auto',
  align: 'right',
  inset: true,
  bordered: false,
  disabled: false,
  readOnly: false,
  requiredMark: true,
};

export const FormContext = createContext<FormContextValue>(DEFAULT_FORM_CONTEXT);

export const FormItemContext = createContext<FormItemContextValue | null>(null);

/** 读取所属表单配置 */
export function useFormContext(): FormContextValue {
  return useContext(FormContext);
}

/** 读取所属表单项上下文（供 Input 等内部控件联动对齐、无边框与错误状态） */
export function useFormItemContext(): FormItemContextValue | null {
  return useContext(FormItemContext);
}
