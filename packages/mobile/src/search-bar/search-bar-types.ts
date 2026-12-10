import type { CSSProperties, ReactNode } from 'react';

/** 搜索框圆角形态 */
export type SearchBarShape = 'rounded' | 'pill';

/** 右侧取消交互模式（传 true 时仅在有输入内容后于框内右侧显示清除图标，不改变搜索框宽度） */
export type SearchBarCancelMode = boolean | 'focus';

export interface SearchBarProps {
  /** 受控搜索内容 */
  value?: string;
  /** 默认搜索内容 */
  defaultValue?: string;
  /** 内容变更时触发 */
  onChange?: (value: string) => void;
  /** 按下回车 / 提交搜索时触发 */
  onSearch?: (value: string) => void;
  /** 点击清空/取消清除图标时触发 */
  onCancel?: () => void;
  /** 点击清空按钮时触发 */
  onClear?: () => void;
  /** 聚焦回调 */
  onFocus?: () => void;
  /** 失焦回调 */
  onBlur?: () => void;
  /** 占位提示文案 */
  placeholder?: string;
  /** 是否允许在有文字时于框内右侧显示一键清除图标，默认 false */
  showCancel?: SearchBarCancelMode;
  /** 预留按钮文案（兼容既有类型定义） */
  cancelText?: ReactNode;
  /** 外观形状：pill 全胶囊（默认）或 rounded 圆角矩形 */
  shape?: SearchBarShape;
  /** 显式控制内部一键清空图标显示；未传时跟随 showCancel */
  clearable?: boolean;
  /** 自定义左侧搜索图标 */
  icon?: ReactNode;
  /** 禁用输入 */
  disabled?: boolean;
  /** 最大字符数 */
  maxLength?: number;
  className?: string;
  style?: CSSProperties;
}
