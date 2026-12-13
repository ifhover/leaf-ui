import { Loader2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { Popup } from '../popup';
import type { DatePickerProps } from './date-picker-types';
import { normalizeDateValue } from './date-picker-utils';
import { DatePickerView } from './date-picker-view';

/**
 * 移动端底部弹出日期时间选择器。
 * 复用滚轮视图与底部弹窗交互，在弹窗打开期间保留草稿日期并在确认后提交。
 */
export function DatePicker({
  open,
  onClose,
  afterClose,
  title,
  subtitle,
  confirmText = '确定',
  cancelText = '取消',
  value,
  defaultValue,
  min,
  max,
  precision = 'day',
  minuteStep = 1,
  columnHeaders = true,
  renderLabel,
  onChange,
  onConfirm,
  onCancel,
  loading = false,
  itemHeight = 44,
  visibleItemCount = 7,
  maskBlur = 'gradient',
  maskClosable = true,
  getContainer,
  zIndex,
  className,
  style,
}: DatePickerProps) {
  const [committedDate, setCommittedDate] = useState<Date>(() =>
    normalizeDateValue(defaultValue, { min, max, precision, minuteStep }),
  );

  const activeCommitted = useMemo(
    () =>
      normalizeDateValue(value !== undefined ? value : committedDate, {
        min,
        max,
        precision,
        minuteStep,
      }),
    [value, committedDate, min, max, precision, minuteStep],
  );

  const [draftDate, setDraftDate] = useState<Date>(() => activeCommitted);

  // 仅在弹窗从关闭转为打开时同步草稿，避免拖动列时覆盖正在选择的值
  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraftDate(activeCommitted);
    }
    wasOpenRef.current = open;
  }, [open, activeCommitted]);

  const handleDraftChange = (nextDate: Date) => {
    setDraftDate(nextDate);
    onChange?.(nextDate);
  };

  const handleCancel = () => {
    setDraftDate(activeCommitted);
    onCancel?.();
    onClose?.();
  };

  const handleConfirm = () => {
    if (loading) return;
    const normalized = normalizeDateValue(draftDate, { min, max, precision, minuteStep });
    if (value === undefined) {
      setCommittedDate(normalized);
    }
    onConfirm?.(normalized);
    onClose?.();
  };

  const panelClasses = ['leaf-m-picker-popup', 'leaf-m-date-picker-popup', className]
    .filter(Boolean)
    .join(' ');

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
          disabled={loading}
          onClick={handleConfirm}
        >
          {confirmText}
        </button>
      </div>

      <div className="leaf-m-picker__body">
        <DatePickerView
          value={draftDate}
          min={min}
          max={max}
          precision={precision}
          minuteStep={minuteStep}
          columnHeaders={columnHeaders}
          renderLabel={renderLabel}
          onChange={handleDraftChange}
          itemHeight={itemHeight}
          visibleItemCount={visibleItemCount}
        />

        {loading ? (
          <div className="leaf-m-picker__loading" role="status" aria-label="加载中">
            <Loader2 className="leaf-m-picker__spinner" size={24} aria-hidden="true" />
          </div>
        ) : null}
      </div>
    </Popup>
  );
}
