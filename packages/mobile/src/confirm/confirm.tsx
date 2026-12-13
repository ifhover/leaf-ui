import { CheckCircle2, CircleAlert, Info, Loader2, TriangleAlert } from 'lucide-react';
import {
  type CSSProperties,
  type ReactNode,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
} from 'react';
import { Backdrop, type BackdropVariant } from '../shared/backdrop';
import { claimMobileEscapeEvent, useMobileOverlayLayer } from '../shared/overlay-stack';
import { MobilePortal, useMobilePortal } from '../shared/portal';
import { usePresence } from '../shared/presence';
import { useBodyScrollLock } from '../shared/scroll-lock';

export type ConfirmType = 'default' | 'success' | 'warning' | 'danger';
export type ConfirmButtonLayout = 'divided' | 'pill';

export interface ConfirmProps {
  /** 是否显示确认框 */
  open: boolean;
  /** 标题 */
  title?: ReactNode;
  /** 辅助说明文字 */
  description?: ReactNode;
  /** 自定义内容区域 */
  children?: ReactNode;
  /** 状态图标（默认仅在 non-default 类型显示，传 null 可隐藏） */
  icon?: ReactNode;
  /** 语义类型 */
  type?: ConfirmType;
  /** 按钮排版：divided 为经典分割双栏，pill 为圆角胶囊按钮 */
  buttonLayout?: ConfirmButtonLayout;
  /** 是否显示取消按钮 */
  showCancel?: boolean;
  /** 确定按钮文案 */
  confirmText?: ReactNode;
  /** 取消按钮文案 */
  cancelText?: ReactNode;
  /** 点击确定回调，支持返回 Promise 自动展示加载态 */
  onConfirm?: () => void | Promise<void>;
  /** 异步确认抛错时的回调 */
  onConfirmError?: (error: unknown) => void;
  /** 点击取消或遮罩关闭时的回调 */
  onCancel?: () => void;
  /** 关闭弹窗回调 */
  onClose?: () => void;
  /** 关闭动画完全结束后回调 */
  afterClose?: () => void;
  /** 遮罩模糊变体，默认径向渐进高斯模糊 */
  maskBlur?: BackdropVariant;
  /** 点击遮罩是否允许取消关闭，默认 false */
  maskClosable?: boolean;
  /** 按下 Escape 是否允许取消关闭 */
  keyboard?: boolean;
  /** 自定义挂载节点 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

const CONFIRM_DURATION = 280;

const typeIcons = {
  default: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: CircleAlert,
} as const;

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    value !== null &&
    (typeof value === 'object' || typeof value === 'function') &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * 移动端确认弹窗，采用径向渐进高斯模糊遮罩，支持原生双栏分割按钮与胶囊按钮两种风格，
 * 并内置异步确认加载锁定。
 */
export function Confirm({
  open,
  title,
  description,
  children,
  icon,
  type = 'default',
  buttonLayout = 'divided',
  showCancel = true,
  confirmText = '确定',
  cancelText = '取消',
  onConfirm,
  onConfirmError,
  onCancel,
  onClose,
  afterClose,
  maskBlur = 'gradient',
  maskClosable = false,
  keyboard = true,
  getContainer,
  zIndex,
  className,
  style,
}: ConfirmProps) {
  const titleId = useId();
  const descId = useId();
  const [confirmLoading, setConfirmLoading] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!open) {
      setConfirmLoading(false);
    }
  }, [open]);

  const { mounted, state } = usePresence(open, CONFIRM_DURATION, afterClose);
  const { target, contained } = useMobilePortal(getContainer);
  const { zIndex: autoZIndex, isTop } = useMobileOverlayLayer(mounted, open, 'confirm');

  useBodyScrollLock(mounted, target);

  const handleCancel = useCallback(() => {
    if (confirmLoading) return;
    onCancel?.();
    onClose?.();
  }, [confirmLoading, onCancel, onClose]);

  useEffect(() => {
    if (!open || !keyboard || confirmLoading || typeof window === 'undefined') return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && isTop() && claimMobileEscapeEvent(event)) {
        handleCancel();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, keyboard, confirmLoading, handleCancel, isTop]);

  const handleConfirm = async () => {
    if (confirmLoading) return;
    if (!onConfirm) {
      onClose?.();
      return;
    }

    try {
      const result = onConfirm();
      if (isPromiseLike(result)) {
        setConfirmLoading(true);
        await result;
        if (mountedRef.current) {
          setConfirmLoading(false);
        }
        onClose?.();
        return;
      }
      onClose?.();
    } catch (error) {
      if (mountedRef.current) {
        setConfirmLoading(false);
      }
      onConfirmError?.(error);
    }
  };

  if (!mounted) return null;

  const StatusIcon = typeIcons[type];
  const resolvedIcon =
    icon === null ? null : icon !== undefined ? (
      icon
    ) : type !== 'default' ? (
      <StatusIcon size={24} strokeWidth={2} aria-hidden="true" />
    ) : null;

  const hasBody = description !== undefined || children !== undefined;
  const resolvedZIndex = zIndex !== undefined ? zIndex : autoZIndex;
  const rootStyle: CSSProperties | undefined =
    resolvedZIndex !== undefined ? { zIndex: resolvedZIndex } : undefined;
  const dialogClasses = ['leaf-m-confirm__dialog', className].filter(Boolean).join(' ');

  return (
    <MobilePortal target={target}>
      <div
        className="leaf-m-confirm-root"
        style={rootStyle}
        data-contained={contained ? 'true' : undefined}
        data-state={state}
      >
        <Backdrop
          direction="center"
          variant={maskBlur}
          state={state}
          contained={contained}
          onClick={maskClosable ? handleCancel : undefined}
        />

        <div
          role="alertdialog"
          aria-modal="true"
          aria-labelledby={title ? titleId : undefined}
          aria-describedby={hasBody ? descId : undefined}
          className={dialogClasses}
          style={style}
          data-type={type}
          data-layout={buttonLayout}
          data-state={state}
        >
          <div className="leaf-m-confirm__content">
            {resolvedIcon ? (
              <div className="leaf-m-confirm__icon" data-type={type}>
                {resolvedIcon}
              </div>
            ) : null}

            {title ? (
              <div id={titleId} className="leaf-m-confirm__title">
                {title}
              </div>
            ) : null}

            {hasBody ? (
              <div id={descId} className="leaf-m-confirm__body">
                {description ? (
                  <div className="leaf-m-confirm__description">{description}</div>
                ) : null}
                {children}
              </div>
            ) : null}
          </div>

          <div
            className="leaf-m-confirm__actions"
            data-layout={buttonLayout}
            data-single={!showCancel ? 'true' : undefined}
          >
            {showCancel ? (
              <button
                type="button"
                className="leaf-m-confirm__btn leaf-m-confirm__btn--cancel"
                disabled={confirmLoading}
                onClick={handleCancel}
              >
                {cancelText}
              </button>
            ) : null}

            <button
              type="button"
              className="leaf-m-confirm__btn leaf-m-confirm__btn--confirm"
              data-type={type}
              disabled={confirmLoading}
              aria-busy={confirmLoading || undefined}
              onClick={handleConfirm}
            >
              {confirmLoading ? (
                <Loader2 className="leaf-m-confirm__spinner" size={16} aria-hidden="true" />
              ) : null}
              <span>{confirmText}</span>
            </button>
          </div>
        </div>
      </div>
    </MobilePortal>
  );
}
