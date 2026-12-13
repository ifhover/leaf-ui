import type { CSSProperties, ReactNode } from 'react';

/** 步骤节点状态 */
export type StepStatus = 'wait' | 'process' | 'finish' | 'warning' | 'error' | 'skipped';

/** 步骤条布局方向 */
export type StepsDirection = 'horizontal' | 'vertical';

/** 单个步骤项配置 */
export interface StepItem {
  key?: string | number;
  /** 步骤标题 */
  title: ReactNode;
  /** 补充描述信息 */
  description?: ReactNode;
  /** 自定义节点图标 */
  icon?: ReactNode;
  /** 单独覆盖该步状态 */
  status?: StepStatus;
  /** 启用 onChange 点击切换时是否禁用该步骤 */
  disabled?: boolean;
}

export interface StepsProps {
  /** 步骤数据列表 */
  items: readonly StepItem[];
  /** 当前步骤索引（从 0 开始），默认 0 */
  current?: number;
  /** 当前步骤默认状态，默认 process */
  status?: 'process' | 'finish' | 'warning' | 'error';
  /** 排列方向：horizontal 紧凑居中横排（默认）或 vertical 纵向时间轴 */
  direction?: StepsDirection;
  /** 设置后允许点击步骤切换 */
  onChange?: (index: number) => void;
  className?: string;
  style?: CSSProperties;
}
