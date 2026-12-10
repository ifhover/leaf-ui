import type { CSSProperties, ReactNode } from 'react';

export interface ImagePreviewRenderContext {
  /** 当前激活图片索引（从 0 开始） */
  index: number;
  /** 图片总数量 */
  total: number;
}

export interface ImagePreviewProps {
  /** 是否打开全屏图片预览 */
  open: boolean;
  /** 图片地址列表 */
  images: readonly string[];
  /** 非受控初始展示索引，默认 0 */
  startPosition?: number;
  /** 受控当前图片索引 */
  index?: number;
  /** 图片切换回调 */
  onChange?: (index: number) => void;
  /** 关闭回调 */
  onClose?: (info: { index: number; url: string }) => void;
  /** 退场过渡结束并销毁后回调 */
  afterClose?: () => void;
  /** 是否显示顶部页码（如 1 / 4），默认 true */
  showIndex?: boolean;
  /** 是否显示底部圆点指示器，默认 true */
  showIndicators?: boolean;
  /** 是否显示右上角关闭按钮，默认 false */
  closeable?: boolean;
  /** 单击遮罩或未滑动图片时是否关闭，默认 true */
  closeOnClickOverlay?: boolean;
  /** 是否支持首尾循环切换，默认 true */
  loop?: boolean;
  /** 双击最大放大倍数，默认 2 */
  maxZoom?: number;
  /** 是否支持 Escape 键关闭，默认 true */
  keyboard?: boolean;
  /** 自定义顶部覆盖区域 */
  renderHeader?: (context: ImagePreviewRenderContext) => ReactNode;
  /** 自定义底部覆盖区域 */
  renderFooter?: (context: ImagePreviewRenderContext) => ReactNode;
  /** 自定义挂载节点 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}
