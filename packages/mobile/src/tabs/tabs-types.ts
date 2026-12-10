import type { CSSProperties, ReactNode } from 'react';

/** 单个标签页配置 */
export interface TabItemConfig {
  key: string;
  /** 标签标题 */
  title: ReactNode;
  /** 是否禁用切换至该页签 */
  disabled?: boolean;
  /** 可选徽标（红点传 true，数字或文字传 string/number） */
  badge?: boolean | number | string;
  /** 页签面板内容 */
  children?: ReactNode;
}

export interface TabPanelProps {
  /** 页签唯一标识 */
  itemKey: string;
  /** 标签标题 */
  title: ReactNode;
  /** 是否禁用 */
  disabled?: boolean;
  /** 可选徽标 */
  badge?: boolean | number | string;
  children?: ReactNode;
}

export interface TabsProps {
  /** 结构化页签配置（与 <TabPanel> 二选一使用） */
  items?: readonly TabItemConfig[];
  /** 受控当前激活 key */
  activeKey?: string;
  /** 非受控默认激活 key */
  defaultActiveKey?: string;
  /** 切换标签回调 */
  onChange?: (key: string) => void;
  /** 头部栏是否吸顶 */
  sticky?: boolean;
  /** 标签数量较多时是否允许横向滑动，默认自适应（> 4 项可滚）或按传入强制控制 */
  scrollable?: boolean;
  /** 是否在底部绘制细分割线，默认 false */
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
