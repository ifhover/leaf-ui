import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useMemo, useState } from 'react';
import type { CalendarValue, CalendarViewProps } from './calendar-types';
import {
  addCalendarMonths,
  buildMonthGridCells,
  canNavigateNextMonth,
  canNavigatePrevMonth,
  compareCalendarDay,
  formatMonthTitle,
  getWeekdayLabels,
  isCalendarDayDisabled,
  isCompleteRangeValue,
  isSameCalendarDay,
  isValidCalendarDate,
  resolveInitialMonth,
  startOfCalendarDay,
} from './calendar-utils';

/**
 * 移动端内嵌月历选择视图。
 * 支持单选与连续日期区间选择，包含起止高亮、区间连带和月份左右切换。
 */
export function CalendarView({
  mode = 'single',
  value,
  defaultValue = null,
  onChange,
  onRangeSelect,
  min,
  max,
  disabledDate,
  weekStartsOn = 0,
  allowSameDay = false,
  className,
  style,
}: CalendarViewProps) {
  const [internalValue, setInternalValue] = useState<CalendarValue>(() => defaultValue);
  const [pendingStart, setPendingStart] = useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = useState<Date>(() =>
    resolveInitialMonth(value !== undefined ? value : defaultValue, min, max),
  );

  const isControlled = value !== undefined;
  const activeValue = isControlled ? value : internalValue;

  const weekdays = useMemo(() => getWeekdayLabels(weekStartsOn), [weekStartsOn]);
  const cells = useMemo(
    () => buildMonthGridCells(currentMonth, weekStartsOn),
    [currentMonth, weekStartsOn],
  );

  const canPrev = canNavigatePrevMonth(currentMonth, min);
  const canNext = canNavigateNextMonth(currentMonth, max);

  const rangeStart =
    mode === 'range'
      ? (pendingStart ?? (isCompleteRangeValue(activeValue) ? activeValue[0] : null))
      : null;
  const rangeEnd =
    mode === 'range'
      ? pendingStart !== null
        ? null
        : isCompleteRangeValue(activeValue)
          ? activeValue[1]
          : null
      : null;

  const singleSelected =
    mode === 'single' && !Array.isArray(activeValue) && isValidCalendarDate(activeValue)
      ? activeValue
      : null;

  const handleDayClick = (date: Date) => {
    const normalizedDay = startOfCalendarDay(date);

    if (mode === 'single') {
      if (!isControlled) {
        setInternalValue(normalizedDay);
      }
      onChange?.(normalizedDay);
      return;
    }

    if (pendingStart === null) {
      setPendingStart(normalizedDay);
      onRangeSelect?.([normalizedDay]);
      return;
    }

    const cmp = compareCalendarDay(normalizedDay, pendingStart);
    if (cmp < 0) {
      setPendingStart(normalizedDay);
      onRangeSelect?.([normalizedDay]);
      return;
    }

    if (cmp === 0 && !allowSameDay) {
      return;
    }

    const completedRange: [Date, Date] = [pendingStart, normalizedDay];
    setPendingStart(null);
    if (!isControlled) {
      setInternalValue(completedRange);
    }
    onRangeSelect?.(completedRange);
    onChange?.(completedRange);
  };

  const classes = ['leaf-m-calendar-view', className ?? ''].filter(Boolean).join(' ');

  return (
    <div className={classes} data-mode={mode} style={style}>
      <div className="leaf-m-calendar__header">
        <button
          type="button"
          className="leaf-m-calendar__nav"
          aria-label="上一月"
          disabled={!canPrev}
          onClick={() => setCurrentMonth((prev) => addCalendarMonths(prev, -1))}
        >
          <ChevronLeft size={18} aria-hidden="true" />
        </button>

        <div className="leaf-m-calendar__month">{formatMonthTitle(currentMonth)}</div>

        <button
          type="button"
          className="leaf-m-calendar__nav"
          aria-label="下一月"
          disabled={!canNext}
          onClick={() => setCurrentMonth((prev) => addCalendarMonths(prev, 1))}
        >
          <ChevronRight size={18} aria-hidden="true" />
        </button>
      </div>

      <div className="leaf-m-calendar__weekdays" aria-hidden="true">
        {weekdays.map((dayName) => (
          <div key={dayName} className="leaf-m-calendar__weekday">
            {dayName}
          </div>
        ))}
      </div>

      <div className="leaf-m-calendar__grid">
        {cells.map((cellDate, index) => {
          if (!cellDate) {
            return (
              <div
                // biome-ignore lint/suspicious/noArrayIndexKey: 月历前后空占位格仅用于网格对齐。
                key={`empty-${index}`}
                className="leaf-m-calendar__cell leaf-m-calendar__cell--empty"
                aria-hidden="true"
              />
            );
          }

          const disabled = isCalendarDayDisabled(cellDate, min, max, disabledDate);
          const isSingleSelected = isSameCalendarDay(cellDate, singleSelected);
          const isRangeStart = isSameCalendarDay(cellDate, rangeStart);
          const isRangeEnd = isSameCalendarDay(cellDate, rangeEnd);
          const isInRange =
            rangeStart !== null &&
            rangeEnd !== null &&
            compareCalendarDay(cellDate, rangeStart) > 0 &&
            compareCalendarDay(cellDate, rangeEnd) < 0;

          const selected = isSingleSelected || isRangeStart || isRangeEnd;
          let caption: string | null = null;
          if (isRangeStart && isRangeEnd) {
            caption = '起/止';
          } else if (isRangeStart) {
            caption = '开始';
          } else if (isRangeEnd) {
            caption = '结束';
          }

          const cellLabel = `${cellDate.getFullYear()}年${cellDate.getMonth() + 1}月${cellDate.getDate()}日`;

          return (
            <button
              key={cellDate.getTime()}
              type="button"
              disabled={disabled}
              aria-label={cellLabel}
              aria-pressed={selected}
              data-selected={selected ? 'true' : undefined}
              data-range-start={isRangeStart && !isRangeEnd ? 'true' : undefined}
              data-range-end={isRangeEnd && !isRangeStart ? 'true' : undefined}
              data-in-range={isInRange ? 'true' : undefined}
              data-has-range={rangeEnd !== null ? 'true' : undefined}
              className="leaf-m-calendar__cell"
              onClick={() => handleDayClick(cellDate)}
            >
              <span className="leaf-m-calendar__day">{cellDate.getDate()}</span>
              {caption !== null ? (
                <span className="leaf-m-calendar__caption">{caption}</span>
              ) : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
