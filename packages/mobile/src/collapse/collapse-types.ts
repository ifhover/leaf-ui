import type { CSSProperties, ReactNode } from 'react';

/** 折叠面板项唯一标识 */
export type CollapseKey = string | number;

/** 折叠面板卡片表面风格 */
export type CollapseSurface = 'white' | 'muted';

/** 结构化折叠项配置 */
export interface CollapseItem {
  key: CollapseKey;
  /** 面板标题 */
  title: ReactNode;
  /** 标题右侧扩展区 */
  extra?: ReactNode;
  /** 是否禁用展开/收起交互 */
  disabled?: boolean;
  /** 展开后展示内容 */
  children?: ReactNode;
}

export interface CollapsePanelProps {
  /** 面板唯一标识 */
  itemKey: CollapseKey;
  /** 面板标题 */
  title: ReactNode;
  /** 标题右侧扩展区 */
  extra?: ReactNode;
  /** 是否禁用 */
  disabled?: boolean;
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}

export interface CollapseProps {
  /** 结构化折叠项（与 <CollapsePanel> 二选一） */
  items?: readonly CollapseItem[];
  /** 受控展开项 key 或数组 */
  activeKey?: CollapseKey | readonly CollapseKey[];
  /** 非受控默认展开项 key 或数组 */
  defaultActiveKey?: CollapseKey | readonly CollapseKey[];
  /** 是否开启手风琴互斥模式（同时仅展开一项），默认 false */
  accordion?: boolean;
  /** 展开状态变化回调 */
  onChange?: (keys: CollapseKey[]) => void;
  /** 卡片背景表面，默认 white */
  surface?: CollapseSurface;
  /** 是否使用带左右留白的圆角卡片风格，默认 true */
  inset?: boolean;
  /** 是否显示卡片外框描边，默认 false */
  bordered?: boolean;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
}
