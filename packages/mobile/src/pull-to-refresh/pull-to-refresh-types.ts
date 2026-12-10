import type { CSSProperties, ReactNode } from 'react';

/** 下拉刷新当前状态 */
export type PullToRefreshStatus = 'normal' | 'pulling' | 'canRelease' | 'refreshing' | 'complete';

export interface PullToRefreshProps {
  /** 触发刷新的异步或同步回调 */
  onRefresh?: () => Promise<void> | void;
  /** 是否禁用下拉刷新 */
  disabled?: boolean;
  /** 触发刷新的下拉阈值距离（px），默认 56 */
  threshold?: number;
  /** 顶部提示区域停靠高度（px），默认 48 */
  headHeight?: number;
  /** 刷新成功后停顿展示“刷新成功”的时长（ms），默认 450 */
  completeDelay?: number;
  /** 下拉过程中但未达阈值时的提示文案 */
  pullingText?: ReactNode;
  /** 下拉距离达到阈值时的提示文案 */
  canReleaseText?: ReactNode;
  /** 正在刷新时的提示文案 */
  refreshingText?: ReactNode;
  /** 刷新完成时的提示文案 */
  completeText?: ReactNode;
  /** 自定义状态提示渲染函数 */
  renderText?: (status: PullToRefreshStatus) => ReactNode;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
