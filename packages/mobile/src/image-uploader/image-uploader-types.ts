import type { CSSProperties, ReactNode } from 'react';
import type { BackdropVariant } from '../shared/backdrop';

/** 单张图片的上传状态 */
export type ImageUploadStatus = 'done' | 'uploading' | 'failed';

/** 上传卡片形状：rounded 为圆角矩形，circle 为圆形（适配头像等场景） */
export type ImageUploadShape = 'rounded' | 'circle';

/** 文件被拒绝的原因 */
export type ImageUploadRejectReason = 'type' | 'size' | 'count' | 'beforeUpload';

/** 异步上传上下文选项 */
export interface ImageUploadOptions {
  /** 当组件卸载、图片被移除或替换时触发取消的信号 */
  signal: AbortSignal;
}

/** 已选或已上传图片数据结构 */
export interface ImageUploadItem {
  key?: string;
  /** 图片展示或服务器返回地址 */
  url: string;
  /** 当前状态，默认 done */
  status?: ImageUploadStatus;
  /** 文件名称 */
  name?: string;
  /** 原始文件对象（本地预览时自动携带） */
  file?: File;
}

/** 异步上传函数返回值 */
export interface ImageUploadResult {
  url: string;
  key?: string;
  name?: string;
}

/** 命令式触发实例（常用于搭配整行可点击 FormItem 使用） */
export interface ImageUploaderRef {
  /** 统一触发入口：已有图片时打开操作菜单，空列表时直接拉起图片选择 */
  trigger: () => void;
  /** 拉起添加文件选择框 */
  chooseFile: () => void;
  /** 打开指定索引图片对应的操作菜单 */
  openActions: (index?: number) => void;
}

export interface ImageUploaderProps {
  /** 受控图片列表 */
  value?: readonly ImageUploadItem[];
  /** 非受控初始图片列表 */
  defaultValue?: readonly ImageUploadItem[];
  /** 图片列表变更回调 */
  onChange?: (items: ImageUploadItem[]) => void;
  /** 自定义异步上传逻辑；不传时直接保留本地预览地址 */
  upload?: (
    file: File,
    options: ImageUploadOptions,
  ) => Promise<ImageUploadItem | ImageUploadResult>;
  /** 选图后校验或转换钩子；返回 false 或 null 可跳过该文件 */
  beforeUpload?: (
    file: File,
    files: File[],
  ) => boolean | File | null | Promise<boolean | File | null>;
  /** 最多允许上传图片数量，默认 9 */
  maxCount?: number;
  /** 单张文件最大字节数限制 */
  maxSize?: number;
  /** 文件因类型、大小、数量或 beforeUpload 校验被拒绝时回调 */
  onReject?: (files: File[], reason: ImageUploadRejectReason) => void;
  /** 上传失败或 beforeUpload 抛出异常时回调 */
  onUploadError?: (error: unknown, file: File) => void;
  /** 是否开启多选（默认 maxCount > 1 时开启） */
  multiple?: boolean;
  /** 接受的文件 MIME 类型 */
  accept?: string;
  /** 每行宫格列数，默认 3 */
  columns?: number;
  /** 固定单个上传块/预览图的宽高尺寸（如 52 或 '56px'），常用于表单左右布局单图上传 */
  itemSize?: number | string;
  /** 预览卡片及上传块圆角形态，默认 rounded */
  shape?: ImageUploadShape;
  /** 自定义圆角大小（如 6 或 '14px'），传入时覆盖 shape 默认圆角 */
  radius?: number | string;
  /** 内部项是否自行渲染为可点击按钮；置入可点击 FormItem 内时默认自动关闭以避免按钮嵌套 */
  interactive?: boolean;
  /** 是否禁用交互 */
  disabled?: boolean;
  /** 点击已上传图片菜单中是否提供删除操作，默认 true */
  deletable?: boolean;
  /** 点击已上传图片菜单中是否提供更换图片操作，默认 true */
  replaceable?: boolean;
  /** 点击已上传图片弹出的 ActionSheet 标题 */
  actionSheetTitle?: ReactNode;
  /** 更换操作按钮文案 */
  replaceText?: ReactNode;
  /** 删除操作按钮文案 */
  deleteText?: ReactNode;
  /** 取消操作按钮文案 */
  cancelText?: ReactNode;
  /** 上传触发块辅助文字（如“上传照片”） */
  uploadText?: ReactNode;
  /** 上传区域下方辅助说明文字 */
  hint?: ReactNode;
  /** 点击已上传图片的自定义拦截钩子；返回 false 可阻止默认 ActionSheet 弹出 */
  onItemClick?: (item: ImageUploadItem, index: number) => boolean | unknown;
  /** 底部 ActionSheet 遮罩模糊效果 */
  maskBlur?: BackdropVariant;
  /** ActionSheet 挂载容器 */
  getContainer?: () => Element | null;
  className?: string;
  style?: CSSProperties;
}
