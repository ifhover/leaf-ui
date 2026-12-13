import type { CSSProperties, ReactNode } from 'react';
import type { BackdropVariant } from '../shared/backdrop';

/** 动作面板单个菜单选项 */
export interface ActionSheetAction {
  key: string | number;
  /** 选项主文案 */
  label: ReactNode;
  /** 选项辅助说明文案 */
  description?: ReactNode;
  /** 危险操作（高亮警示色） */
  danger?: boolean;
  /** 是否禁用该选项 */
  disabled?: boolean;
  /** 是否处于加载中 */
  loading?: boolean;
  /** 单独点击回调（支持返回 Promise 展示异步加载状态） */
  onClick?: () => void | Promise<void>;
}

export interface ActionSheetProps {
  /** 是否显示动作面板 */
  open: boolean;
  /** 关闭回调 */
  onClose?: () => void;
  /** 退出动画完全结束后触发 */
  afterClose?: () => void;
  /** 顶部标题 */
  title?: ReactNode;
  /** 顶部副标题或操作说明 */
  description?: ReactNode;
  /** 底部操作选项列表 */
  actions: readonly ActionSheetAction[];
  /** 选择任一选项触发（支持返回 Promise 展示异步加载状态） */
  onSelect?: (action: ActionSheetAction, index: number) => void | Promise<void>;
  /** 底部取消按钮文案；传 false 可隐藏取消按钮 */
  cancelText?: ReactNode | false;
  /** 点击选项并完成回调后是否自动关闭面板，默认 true */
  closeOnAction?: boolean;
  /** 遮罩模糊效果 */
  maskBlur?: BackdropVariant;
  /** 点击遮罩是否允许关闭 */
  maskClosable?: boolean;
  /** 自定义挂载容器 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}
