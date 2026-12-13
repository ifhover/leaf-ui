import { Loader2 } from 'lucide-react';
import { type CSSProperties, type ReactNode, useEffect, useMemo, useRef, useState } from 'react';
import { Popup } from '../popup/popup';
import { Result } from '../result/result';
import type { BackdropVariant } from '../shared/backdrop';
import { computePickerStageHeight } from './picker-column';
import type { PickerColumn, PickerOption, PickerOptionValue } from './picker-types';
import { normalizePickerValues, PickerView } from './picker-view';

export interface PickerProps {
  /** 是否弹出滚轮面板 */
  open: boolean;
  /** 关闭弹窗回调（含点击取消、确定或遮罩） */
  onClose?: () => void;
  /** 关闭动效完全结束后的回调 */
  afterClose?: () => void;
  /** 多列选项配置 */
  columns?: readonly PickerColumn[];
  /** 单列简写选项配置（未传 columns 时生效） */
  options?: PickerColumn;
  /** 多列顶部列标题 */
  columnHeaders?: readonly ReactNode[];
  /** 当前选中值数组 */
  value?: readonly PickerOptionValue[];
  /** 默认选中值数组 */
  defaultValue?: readonly PickerOptionValue[];
  /** 滑动切换列时触发，可用于多列联动更新 columns */
  onChange?: (value: PickerOptionValue[], selectedOptions: Array<PickerOption | undefined>) => void;
  /** 点击确定时触发 */
  onConfirm?: (
    value: PickerOptionValue[],
    selectedOptions: Array<PickerOption | undefined>,
  ) => void;
  /** 点击取消或遮罩关闭时触发 */
  onCancel?: () => void;
  /** 顶部主标题 */
  title?: ReactNode;
  /** 标题下方柔和辅助说明 */
  subtitle?: ReactNode;
  /** 确认按钮文字，默认「确定」 */
  confirmText?: ReactNode;
  /** 取消按钮文字，默认「取消」 */
  cancelText?: ReactNode;
  /** 是否显示不透明加载遮盖层（带渐隐渐显） */
  loading?: boolean;
  /** 加载图标下方提示文字，默认「加载中...」 */
  loadingText?: ReactNode;
  /** 空数据主文案，默认「暂无可选项」 */
  emptyText?: ReactNode;
  /** 空数据补充描述 */
  emptyDescription?: ReactNode;
  /** 滚轮单项高度（px），默认 44 */
  itemHeight?: number;
  /** 滚轮可见行数，默认 7 */
  visibleItemCount?: number;
  /** 遮罩模糊变体，默认渐进高斯模糊 */
  maskBlur?: BackdropVariant;
  /** 点击遮罩是否取消并关闭，默认 true */
  maskClosable?: boolean;
  /** 自定义挂载节点 */
  getContainer?: () => Element | null;
  /** 自定义层级 */
  zIndex?: number;
  className?: string;
  style?: CSSProperties;
}

/**
 * 移动端底部弹出滚轮选择器。
 * 打开时维护草稿状态，支持多列级联而不中断草稿，取消时自动还原原值；
 * 加载时使用不透明面板渐隐渐显遮盖选项区域，空数据时展示 Result 空态。
 */
export function Picker({
  open,
  onClose,
  afterClose,
  columns,
  options,
  columnHeaders,
  value,
  defaultValue,
  onChange,
  onConfirm,
  onCancel,
  title,
  subtitle,
  confirmText = '确定',
  cancelText = '取消',
  loading = false,
  loadingText = '加载中...',
  emptyText = '暂无可选项',
  emptyDescription,
  itemHeight = 44,
  visibleItemCount = 7,
  maskBlur = 'gradient',
  maskClosable = true,
  getContainer,
  zIndex,
  className,
  style,
}: PickerProps) {
  const resolvedColumns = useMemo<readonly PickerColumn[]>(() => {
    if (columns) return columns;
    if (options) return [options];
    return [];
  }, [columns, options]);

  const isEmpty =
    resolvedColumns.length === 0 || resolvedColumns.every((column) => column.length === 0);

  const [committedValue, setCommittedValue] = useState<PickerOptionValue[]>(
    () => normalizePickerValues(resolvedColumns, defaultValue).values,
  );

  const activeCommitted = value !== undefined ? value : committedValue;
  const [draftValue, setDraftValue] = useState<PickerOptionValue[]>(
    () => normalizePickerValues(resolvedColumns, activeCommitted).values,
  );

  // 仅在弹窗从关闭转为打开时初始化草稿，避免级联更新 columns 时冲掉正在滑动的草稿
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraftValue(normalizePickerValues(resolvedColumns, activeCommitted).values);
    }
    wasOpenRef.current = open;
  }, [open, activeCommitted, resolvedColumns]);

  const handleDraftChange = (
    nextValues: PickerOptionValue[],
    selectedOptions: Array<PickerOption | undefined>,
  ) => {
    setDraftValue(nextValues);
    onChange?.(nextValues, selectedOptions);
  };

  const handleCancel = () => {
    setDraftValue(normalizePickerValues(resolvedColumns, activeCommitted).values);
    onCancel?.();
    onClose?.();
  };

  const handleConfirm = () => {
    if (loading || isEmpty) return;
    const normalized = normalizePickerValues(resolvedColumns, draftValue);
    if (value === undefined) {
      setCommittedValue(normalized.values);
    }
    onConfirm?.(normalized.values, normalized.selectedOptions);
    onClose?.();
  };

  const panelClasses = ['leaf-m-picker-popup', className].filter(Boolean).join(' ');
  const stageHeight = computePickerStageHeight(itemHeight, visibleItemCount);

  return (
    <Popup
      open={open}
      onClose={handleCancel}
      afterClose={afterClose}
      position="bottom"
      maskBlur={maskBlur}
      maskClosable={maskClosable}
      getContainer={getContainer}
      zIndex={zIndex}
      className={panelClasses}
      style={style}
    >
      <div className="leaf-m-picker__toolbar">
        <button
          type="button"
          className="leaf-m-picker__action leaf-m-picker__action--cancel"
          onClick={handleCancel}
        >
          {cancelText}
        </button>

        <div className="leaf-m-picker__heading">
          {title ? <div className="leaf-m-picker__title">{title}</div> : null}
          {subtitle ? <div className="leaf-m-picker__subtitle">{subtitle}</div> : null}
        </div>

        <button
          type="button"
          className="leaf-m-picker__action leaf-m-picker__action--confirm"
          disabled={loading || isEmpty}
          onClick={handleConfirm}
        >
          {confirmText}
        </button>
      </div>

      <div className="leaf-m-picker__body">
        {!isEmpty ? (
          <PickerView
            columns={resolvedColumns}
            columnHeaders={columnHeaders}
            value={draftValue}
            onChange={handleDraftChange}
            itemHeight={itemHeight}
            visibleItemCount={visibleItemCount}
          />
        ) : (
          <div className="leaf-m-picker__empty" style={{ minHeight: `${stageHeight}px` }}>
            <Result status="empty" compact title={emptyText} description={emptyDescription} />
          </div>
        )}

        <div
          className="leaf-m-picker__loading"
          role="status"
          aria-live="polite"
          data-visible={loading ? 'true' : 'false'}
          aria-hidden={!loading || undefined}
        >
          <Loader2 className="leaf-m-picker__spinner" size={24} aria-hidden="true" />
          {loadingText !== undefined && loadingText !== null ? (
            <span className="leaf-m-picker__loading-text">{loadingText}</span>
          ) : null}
        </div>
      </div>
    </Popup>
  );
}
