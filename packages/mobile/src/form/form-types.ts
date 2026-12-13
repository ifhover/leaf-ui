import type { CSSProperties, FormEvent, FormHTMLAttributes, ReactNode } from 'react';
import type { FormAlign, FormLayout, FormSurface } from './form-context';

export interface FormProps extends Omit<FormHTMLAttributes<HTMLFormElement>, 'onSubmit'> {
  /** 分组卡片表面风格：white 适配灰底背景，muted 适配白底背景 */
  surface?: FormSurface;
  /** 标签与控件默认排布方式 */
  layout?: FormLayout;
  /** 水平布局下默认标签宽度（默认 'auto' 自适应单行，不换行截断；超半宽再自然折行） */
  labelWidth?: number | string;
  /** 水平布局控件内容默认对齐方式，默认 'right'（layout="vertical" 时自动左对齐） */
  align?: FormAlign;
  /** 是否使用带左右边距与圆角的卡片风格 */
  inset?: boolean;
  /** 是否为分组卡片启用外框描边（常用于纯白画布中的白底卡片），默认 false */
  bordered?: boolean;
  /** 全局禁用态 */
  disabled?: boolean;
  /** 全局只读态 */
  readOnly?: boolean;
  /** 是否展示必填星号标记 */
  requiredMark?: boolean;
  /** 表单底部区域（如提交按钮组） */
  footer?: ReactNode;
  /** 表单提交回调 */
  onSubmit?: (event: FormEvent<HTMLFormElement>) => void;
  children?: ReactNode;
}

export interface FormGroupProps {
  /** 分组上方标题 */
  title?: ReactNode;
  /** 分组下方补充说明 */
  footer?: ReactNode;
  /** 覆盖所属 Form 的卡片表面风格 */
  surface?: FormSurface;
  /** 覆盖所属 Form 的卡片圆角内嵌形态 */
  inset?: boolean;
  /** 覆盖所属 Form 的卡片外框描边状态 */
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}

export interface FormItemProps {
  /** 字段标签 */
  label?: ReactNode;
  /** 是否显示必填标记 */
  required?: boolean;
  /** 覆盖布局方向 */
  layout?: FormLayout;
  /** 覆盖水平标签宽度 */
  labelWidth?: number | string;
  /** 覆盖内容对齐方式 */
  align?: FormAlign;
  /** 水平布局下是否使标签与右侧控件垂直居中对齐 */
  center?: boolean;
  /** 是否可点击（传入 onClick 时默认开启） */
  clickable?: boolean;
  /** 是否展示右侧箭头（clickable 为 true 时默认开启） */
  arrow?: boolean;
  /** 控件空态占位文案（children 为空时展示） */
  placeholder?: ReactNode;
  /** 行右侧附加内容 */
  extra?: ReactNode;
  /** 错误提示文案 */
  error?: ReactNode;
  /** 辅助说明文案（无 error 时显示） */
  help?: ReactNode;
  /** 禁用该行 */
  disabled?: boolean;
  /** 只读该行 */
  readOnly?: boolean;
  /** 手动绑定内部控件 id */
  htmlFor?: string;
  /** 行点击回调 */
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
