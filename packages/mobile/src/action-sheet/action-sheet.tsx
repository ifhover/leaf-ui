import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Popup } from '../popup';
import type { ActionSheetAction, ActionSheetProps } from './action-sheet-types';

function isPromiseLike(value: unknown): value is PromiseLike<unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'then' in value &&
    typeof (value as { then?: unknown }).then === 'function'
  );
}

/**
 * 移动端底部动作菜单（ActionSheet）。
 * 基于 Popup 底部弹出，支持标题说明、危险态操作、禁用态、异步加载等待与独立取消栏。
 */
export function ActionSheet({
  open,
  onClose,
  afterClose,
  title,
  description,
  actions,
  onSelect,
  cancelText = '取消',
  closeOnAction = true,
  maskBlur = 'gradient',
  maskClosable = true,
  getContainer,
  zIndex,
  className,
  style,
}: ActionSheetProps) {
  const [pendingKey, setPendingKey] = useState<string | number | null>(null);

  const handleActionClick = async (action: ActionSheetAction, index: number) => {
    if (action.disabled || action.loading || pendingKey !== null) return;

    const clickResult = action.onClick?.();
    const selectResult = onSelect?.(action, index);

    if (isPromiseLike(clickResult) || isPromiseLike(selectResult)) {
      setPendingKey(action.key);
      try {
        await Promise.all([clickResult, selectResult]);
        if (closeOnAction) {
          onClose?.();
        }
      } catch {
        // 异步抛错时交由业务方处理，组件仅负责复位加载状态
      } finally {
        setPendingKey(null);
      }
      return;
    }

    if (closeOnAction) {
      onClose?.();
    }
  };

  const handleCancel = () => {
    if (pendingKey !== null) return;
    onClose?.();
  };

  const hasHeader = title !== undefined || description !== undefined;
  const showCancel = cancelText !== false && cancelText !== null;
  const classes = ['leaf-m-action-sheet', className ?? ''].filter(Boolean).join(' ');

  return (
    <Popup
      open={open}
      onClose={handleCancel}
      afterClose={afterClose}
      position="bottom"
      round
      safeArea
      maskBlur={maskBlur}
      maskClosable={maskClosable && pendingKey === null}
      getContainer={getContainer}
      zIndex={zIndex}
      className={classes}
      style={style}
    >
      <div className="leaf-m-action-sheet__panel">
        {hasHeader ? (
          <div className="leaf-m-action-sheet__header">
            {title !== undefined ? <div className="leaf-m-action-sheet__title">{title}</div> : null}
            {description !== undefined ? (
              <div className="leaf-m-action-sheet__description">{description}</div>
            ) : null}
          </div>
        ) : null}

        <div className="leaf-m-action-sheet__list">
          {actions.map((action, index) => {
            const isLoading = Boolean(action.loading) || pendingKey === action.key;
            const isDisabled = Boolean(action.disabled) || (pendingKey !== null && !isLoading);

            return (
              <button
                key={action.key}
                type="button"
                className="leaf-m-action-sheet__item"
                disabled={isDisabled}
                aria-busy={isLoading || undefined}
                data-danger={action.danger ? 'true' : undefined}
                data-disabled={isDisabled ? 'true' : undefined}
                data-loading={isLoading ? 'true' : undefined}
                onClick={() => void handleActionClick(action, index)}
              >
                <span className="leaf-m-action-sheet__item-main">
                  {isLoading ? (
                    <Loader2
                      className="leaf-m-action-sheet__spinner"
                      size={17}
                      aria-hidden="true"
                    />
                  ) : null}
                  <span className="leaf-m-action-sheet__label">{action.label}</span>
                </span>

                {action.description !== undefined ? (
                  <span className="leaf-m-action-sheet__sub">{action.description}</span>
                ) : null}
              </button>
            );
          })}
        </div>

        {showCancel ? (
          <>
            <div className="leaf-m-action-sheet__gap" aria-hidden="true" />
            <button
              type="button"
              className="leaf-m-action-sheet__cancel"
              disabled={pendingKey !== null}
              onClick={handleCancel}
            >
              {cancelText}
            </button>
          </>
        ) : null}
      </div>
    </Popup>
  );
}
