import type { CSSProperties, ReactNode } from 'react';
import type { BackdropVariant } from '../shared/backdrop';

/** 日期选择器精度（time / time-second 为纯时间选择模式） */
export type DatePickerPrecision =
  | 'year'
  | 'month'
  | 'day'
  | 'hour'
  | 'minute'
  | 'time'
  | 'time-second';

/** 日期滚轮列类型 */
export type DatePickerColumnType = 'year' | 'month' | 'day' | 'hour' | 'minute' | 'second';

/** 日期选项自定义文案渲染函数 */
export type DatePickerLabelFormatter = (type: DatePickerColumnType, value: number) => ReactNode;

export interface DatePickerViewProps {
  /** 受控日期值 */
  value?: Date;
  /** 非受控默认日期值 */
  defaultValue?: Date;
  /** 最小可选日期 */
  min?: Date;
  /** 最大可选日期 */
  max?: Date;
  /** 选择精度 */
  precision?: DatePickerPrecision;
  /** 分钟步长（precision 为 minute 时生效） */
  minuteStep?: number;
  /** 列标题配置：true 显示默认中文单位，false 隐藏，数组可自定义 */
  columnHeaders?: boolean | readonly ReactNode[];
  /** 自定义每一列数字的显示文案 */
  renderLabel?: DatePickerLabelFormatter;
  /** 日期变化回调 */
  onChange?: (value: Date) => void;
  /** 单项高度（px） */
  itemHeight?: number;
  /** 可见行数（建议奇数） */
  visibleItemCount?: number;
  className?: string;
  style?: CSSProperties;
}

export interface DatePickerProps extends Omit<DatePickerViewProps, 'className' | 'style'> {
  /** 是否打开底部弹窗 */
  open: boolean;
  /** 关闭回调 */
  onClose?: () => void;
  /** 退出动画完全结束回调 */
  afterClose?: () => void;
  /** 顶部主标题 */
  title?: ReactNode;
  /** 顶部副标题 */
  subtitle?: ReactNode;
  /** 确认按钮文字 */
  confirmText?: ReactNode;
  /** 取消按钮文字 */
  cancelText?: ReactNode;
  /** 点击确认回调 */
  onConfirm?: (value: Date) => void;
  /** 点击取消回调 */
  onCancel?: () => void;
  /** 加载状态 */
  loading?: boolean;
  /** 遮罩模糊效果 */
  maskBlur?: BackdropVariant;
  /** 是否允许点击遮罩关闭 */
  maskClosable?: boolean;
  /** 自定义挂载容器 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}
