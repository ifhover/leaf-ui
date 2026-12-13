import type { CSSProperties, ReactNode } from 'react';

/** 通知提示条色调语义 */
export type NoticeBarTone = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface NoticeBarProps {
  /** 语义色调，默认 neutral */
  tone?: NoticeBarTone;
  /** 可选标题（传入时与正文形成层次排版） */
  title?: ReactNode;
  /** 提示正文内容 */
  children?: ReactNode;
  /** 左侧图标节点；传 null 可隐藏默认语义图标 */
  icon?: ReactNode | null;
  /** 右侧操作区插槽（如胶囊按钮） */
  extra?: ReactNode;
  /** 是否允许关闭，默认 false */
  closable?: boolean;
  /** 点击关闭按钮回调 */
  onClose?: () => void;
  /** 是否默认折行展示完整文案，默认 false */
  wrap?: boolean;
  /** 是否允许点击展开/收起多行文本，默认 false */
  expandable?: boolean;
  /** 非受控初始展开状态，默认 false */
  defaultExpanded?: boolean;
  /** 点击提示条主体回调 */
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}
