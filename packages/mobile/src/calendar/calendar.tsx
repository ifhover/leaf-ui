import { useEffect, useRef, useState } from 'react';
import { Popup } from '../popup';
import type { CalendarProps, CalendarValue } from './calendar-types';
import { isCalendarValueReady } from './calendar-utils';
import { CalendarView } from './calendar-view';

/**
 * 移动端底部弹出日历选择器（Calendar）。
 * 支持单选及日期区间模式，关闭后自动复位草稿，区间未选满起止日期时禁用确认按钮。
 */
export function Calendar({
  open,
  onClose,
  afterClose,
  title = '选择日期',
  subtitle,
  confirmText = '确定',
  allowClear = false,
  clearText = '清空',
  onClear,
  footer,
  mode = 'single',
  value,
  defaultValue = null,
  min,
  max,
  disabledDate,
  weekStartsOn = 0,
  allowSameDay = false,
  onChange,
  onConfirm,
  maskBlur = 'gradient',
  maskClosable = true,
  getContainer,
  zIndex,
  className,
  style,
}: CalendarProps) {
  const [committedValue, setCommittedValue] = useState<CalendarValue>(() => defaultValue);
  const activeCommitted = value !== undefined ? value : committedValue;

  const [draftValue, setDraftValue] = useState<CalendarValue>(() => activeCommitted);
  const [rangeSelecting, setRangeSelecting] = useState(false);

  const wasOpenRef = useRef(false);
  useEffect(() => {
    if (open && !wasOpenRef.current) {
      setDraftValue(activeCommitted);
      setRangeSelecting(false);
    }
    wasOpenRef.current = open;
  }, [open, activeCommitted]);

  const handleDraftChange = (nextValue: CalendarValue) => {
    setRangeSelecting(false);
    setDraftValue(nextValue);
    onChange?.(nextValue);
  };

  const handleRangeSelect = (range: [Date] | [Date, Date]) => {
    setRangeSelecting(range.length === 1);
  };

  const canConfirm = !rangeSelecting && isCalendarValueReady(mode, draftValue);

  const handleConfirm = () => {
    if (!canConfirm) return;
    if (value === undefined) {
      setCommittedValue(draftValue);
    }
    onConfirm?.(draftValue);
    onClose?.();
  };

  const handleClear = () => {
    setRangeSelecting(false);
    setDraftValue(null);
    if (value === undefined) {
      setCommittedValue(null);
    }
    onChange?.(null);
    onClear?.();
    onClose?.();
  };

  const resolvedSubtitle = typeof subtitle === 'function' ? subtitle(draftValue) : subtitle;
  const classes = ['leaf-m-calendar-popup', className ?? ''].filter(Boolean).join(' ');

  return (
    <Popup
      open={open}
      onClose={onClose}
      afterClose={afterClose}
      position="bottom"
      round
      safeArea
      maskBlur={maskBlur}
      maskClosable={maskClosable}
      getContainer={getContainer}
      zIndex={zIndex}
      className={classes}
      style={style}
    >
      <div className="leaf-m-calendar__popup-header">
        <div className="leaf-m-calendar__popup-title">{title}</div>
        {resolvedSubtitle !== undefined &&
        resolvedSubtitle !== null &&
        resolvedSubtitle !== false ? (
          <div className="leaf-m-calendar__popup-subtitle">{resolvedSubtitle}</div>
        ) : null}
      </div>

      <CalendarView
        mode={mode}
        value={draftValue}
        min={min}
        max={max}
        disabledDate={disabledDate}
        weekStartsOn={weekStartsOn}
        allowSameDay={allowSameDay}
        onRangeSelect={handleRangeSelect}
        onChange={handleDraftChange}
      />

      {footer !== undefined ? (
        <div className="leaf-m-calendar__footer">{footer}</div>
      ) : (
        <div className="leaf-m-calendar__footer" data-has-clear={allowClear ? 'true' : undefined}>
          {allowClear ? (
            <button type="button" className="leaf-m-calendar__clear" onClick={handleClear}>
              {clearText}
            </button>
          ) : null}
          <button
            type="button"
            disabled={!canConfirm}
            className="leaf-m-calendar__confirm"
            onClick={handleConfirm}
          >
            {confirmText}
          </button>
        </div>
      )}
    </Popup>
  );
}
