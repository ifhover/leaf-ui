import type { CSSProperties, ReactNode } from 'react';

export interface NavBarProps {
  /** 居中标题内容（未传时左区可扩展占满中间空白，方便放置头像与邮箱等组合信息） */
  title?: ReactNode;
  /** 是否显示左侧返回触发按钮；未显式传入时只要提供了 onBack 即显示 */
  showBack?: boolean;
  /** 自定义返回图标 */
  backIcon?: ReactNode;
  /** 返回图标旁辅助文字 */
  backText?: ReactNode;
  /** 点击返回按钮回调 */
  onBack?: () => void;
  /** 返回按钮无障碍标签，默认「返回」 */
  backAriaLabel?: string;
  /** 左侧扩展内容区（位于返回按钮右侧，可用于定制头像、昵称与邮箱等） */
  left?: ReactNode;
  /** 右侧操作区 */
  right?: ReactNode;
  /** 是否显示底部分割线，默认 false */
  bordered?: boolean;
  /** 是否启用透明背景（悬浮于封面图上方，滚动后可切换为实底），默认 false */
  transparent?: boolean;
  /** 背景不透明度（0–1），适合与页面滚动位置 scrollTop 联动实现连续渐变；传入后优先于 transparent 控制背景与前景色切换 */
  backgroundOpacity?: number;
  /** 标题不透明度（0–1），常与 backgroundOpacity 配合随滚动渐显居中标题 */
  titleOpacity?: number;
  /** 是否固定吸顶定位 */
  fixed?: boolean;
  /** fixed 开启时是否在文档流中自动生成等高占位容器 */
  placeholder?: boolean;
  /** 是否开启顶部安全区适配 */
  safeAreaInsetTop?: boolean;
  /** 导航栏内容区高度（px），默认 48 */
  height?: number;
  /** 固定定位时的 z-index，默认 900 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}
