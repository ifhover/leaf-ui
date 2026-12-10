import type { CSSProperties, ReactNode } from 'react';
import type { PickerOption, PickerOptionValue } from '../picker/picker-types';

/** 搜索框圆角形态 */
export type SearchBarShape = 'rounded' | 'pill';

/** 右侧取消交互模式（传 true 时仅在有输入内容后于框内右侧显示清除图标，不改变搜索框宽度） */
export type SearchBarCancelMode = boolean | 'focus';

/** 搜索框前置选项配置项 */
export interface SearchBarScopeOption extends PickerOption {
  /** 选中该项时自动采用的占位提示（未显式传 placeholder 时生效） */
  placeholder?: string;
}

export interface SearchBarProps {
  /** 受控搜索内容 */
  value?: string;
  /** 默认搜索内容 */
  defaultValue?: string;
  /** 内容变更时触发 */
  onChange?: (value: string) => void;
  /** 按下回车 / 提交搜索时触发；若配置了前置选项，第二参数携带当前选项值 */
  onSearch?: (value: string, scopeValue?: PickerOptionValue) => void;
  /** 点击清空/取消清除图标时触发 */
  onCancel?: () => void;
  /** 点击清空按钮时触发 */
  onClear?: () => void;
  /** 聚焦回调 */
  onFocus?: () => void;
  /** 失焦回调 */
  onBlur?: () => void;
  /** 占位提示文案（传空或省略时优先采用当前前置选项配置的 placeholder） */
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
  /** 搜索框前置选项列表；传入后在搜索图标后展示切换选项，点击弹出内置 Picker */
  scopeOptions?: readonly SearchBarScopeOption[];
  /** 受控前置选项值 */
  scopeValue?: PickerOptionValue;
  /** 默认前置选项值 */
  defaultScopeValue?: PickerOptionValue;
  /** 自定义前置选项文案（未传 scopeOptions 时可单独展示并配合 onScopeClick 使用） */
  scopeLabel?: ReactNode;
  /** 内置前置选择器标题，默认「选择搜索类型」 */
  scopeTitle?: ReactNode;
  /** 前置选项确认变更时触发 */
  onScopeChange?: (value: PickerOptionValue, option?: SearchBarScopeOption) => void;
  /** 点击前置选项按钮时触发 */
  onScopeClick?: () => void;
  /** 输入框内部右侧附加内容（如扫码、语音按钮） */
  suffix?: ReactNode;
  /** 搜索框外部左侧内容（如返回按钮、定位城市） */
  left?: ReactNode;
  /** 搜索框外部右侧操作区（始终固定显示，不随聚焦隐藏跳动） */
  action?: ReactNode;
  /** 是否为只读模式（常搭配 onClick 用于点击跳转独立搜索页） */
  readOnly?: boolean;
  /** 是否在挂载时自动聚焦输入框 */
  autoFocus?: boolean;
  /** 点击搜索框输入区域触发（常用于只读跳转模式） */
  onClick?: () => void;
  /** 禁用输入 */
  disabled?: boolean;
  /** 最大字符数 */
  maxLength?: number;
  className?: string;
  style?: CSSProperties;
}
