import type { CSSProperties, ReactNode } from 'react';

/** 无 extra 时主按钮组的排列比例：equal 等宽、weighted 0.9fr/1.6fr 权重分栏、auto 自适应横排 */
export type ActionBarLayout = 'equal' | 'weighted' | 'auto';

export interface ActionBarProps {
  /** 左侧附加内容区（如汇总价格、明细按钮或勾选统计） */
  extra?: ReactNode;
  /** 主操作按钮区 */
  children?: ReactNode;
  /** 无 extra 时的按钮排布方式，默认 equal */
  layout?: ActionBarLayout;
  /** 是否显示顶部分割线，默认 false */
  bordered?: boolean;
  /** 是否叠加底部安全区留白（嵌在已有安全区的 Popup 内时传 false），默认 true */
  safeArea?: boolean;
  /** 是否固定悬浮于视口底部 */
  fixed?: boolean;
  /** fixed 开启时是否在文档流生成等高占位容器 */
  placeholder?: boolean;
  className?: string;
  style?: CSSProperties;
}
