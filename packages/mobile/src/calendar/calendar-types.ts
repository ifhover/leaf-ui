import type { CSSProperties, ReactNode } from 'react';
import type { BackdropVariant } from '../shared/backdrop';

/** 日历选择模式：single 单选日期，range 选择起止区间 */
export type CalendarMode = 'single' | 'range';

/** 日历值类型 */
export type CalendarValue = Date | [Date, Date] | null;

export interface CalendarViewProps {
  /** 选择模式，默认 single */
  mode?: CalendarMode;
  /** 受控日期或区间值 */
  value?: CalendarValue;
  /** 默认日期或区间值 */
  defaultValue?: CalendarValue;
  /** 选中日期或区间变化时触发 */
  onChange?: (value: CalendarValue) => void;
  /** 区间选择进行中回调（选完起点为一元组，选完终点为二元组） */
  onRangeSelect?: (range: [Date] | [Date, Date]) => void;
  /** 最小可选日期 */
  min?: Date;
  /** 最大可选日期 */
  max?: Date;
  /** 自定义日期禁用判断函数 */
  disabledDate?: (date: Date) => boolean;
  /** 每周起始日：0 为周日（默认），1 为周一 */
  weekStartsOn?: 0 | 1;
  /** 区间模式下是否允许起止选择同一天，默认 false */
  allowSameDay?: boolean;
  className?: string;
  style?: CSSProperties;
}

export interface CalendarProps
  extends Omit<CalendarViewProps, 'className' | 'style' | 'onRangeSelect'> {
  /** 是否显示底部日历弹窗 */
  open: boolean;
  /** 关闭回调 */
  onClose?: () => void;
  /** 退出动画结束后回调 */
  afterClose?: () => void;
  /** 顶部标题 */
  title?: ReactNode;
  /** 顶部副标题或基于当前草稿值的动态摘要 */
  subtitle?: ReactNode | ((value: CalendarValue) => ReactNode);
  /** 确认按钮文案 */
  confirmText?: ReactNode;
  /** 是否展示底部清空按钮，默认 false */
  allowClear?: boolean;
  /** 清空按钮文案，默认「清空」 */
  clearText?: ReactNode;
  /** 点击清空按钮回调 */
  onClear?: () => void;
  /** 自定义底部区域，传入时替换默认操作按钮 */
  footer?: ReactNode;
  /** 点击确认回调 */
  onConfirm?: (value: CalendarValue) => void;
  /** 遮罩模糊效果 */
  maskBlur?: BackdropVariant;
  /** 点击遮罩是否允许关闭 */
  maskClosable?: boolean;
  /** 自定义挂载容器 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}
