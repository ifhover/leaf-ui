import type { CSSProperties, ReactNode } from 'react';

/** 结果状态类型 */
export type ResultStatus = 'success' | 'error' | 'empty' | 'warning' | 'info';

export interface ResultProps {
  /** 语义状态，默认 empty */
  status?: ResultStatus;
  /** 主标题，未传时按 status 使用默认状态文案 */
  title?: ReactNode;
  /** 辅助说明文字 */
  description?: ReactNode;
  /** 自定义图标节点，传 null 可隐藏图标 */
  icon?: ReactNode;
  /** 是否使用紧凑尺寸，适合嵌入选择器、卡片或局部面板 */
  compact?: boolean;
  /** 底部操作区（通常放置按钮） */
  extra?: ReactNode;
  /** 补充内容区 */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
