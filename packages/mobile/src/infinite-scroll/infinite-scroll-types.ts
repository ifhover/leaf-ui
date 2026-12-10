import type { CSSProperties, ReactNode } from 'react';

export interface InfiniteScrollProps {
  /** 是否还有更多数据可加载 */
  hasMore: boolean;
  /** 触底加载更多数据的异步回调 */
  loadMore: () => Promise<void> | void;
  /** 距离底部多少 px 时提前触发加载，默认 120 */
  threshold?: number;
  /** 是否暂停触底检测与加载（例如配合 PullToRefresh 正在刷新时设为 true） */
  disabled?: boolean;
  /** 加载中文案 */
  loadingText?: ReactNode;
  /** 全部加载完毕文案 */
  noMoreText?: ReactNode;
  /** 加载异常重试按钮文案 */
  errorText?: ReactNode;
  /** 可选自定义内容渲染（未传时渲染默认加载/完成/失败状态条） */
  children?: ReactNode;
  className?: string;
  style?: CSSProperties;
}
