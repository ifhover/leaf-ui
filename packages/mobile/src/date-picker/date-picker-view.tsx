import { useMemo, useState } from 'react';
import { type PickerOptionValue, PickerView } from '../picker';
import type { DatePickerViewProps } from './date-picker-types';
import {
  buildDatePickerColumns,
  clampDateParts,
  getDateColumnTypes,
  normalizeDateValue,
  normalizeMinuteStep,
  resolveDateBounds,
} from './date-picker-utils';

/**
 * 移动端内嵌日期时间滚轮视图。
 * 随年月切换自动钳制月末天数，并按最小/最大边界动态联动各列范围。
 */
export function DatePickerView({
  value,
  defaultValue,
  min,
  max,
  precision = 'day',
  minuteStep = 1,
  columnHeaders = true,
  renderLabel,
  onChange,
  itemHeight = 44,
  visibleItemCount = 7,
  className,
  style,
}: DatePickerViewProps) {
  const [internalDate, setInternalDate] = useState<Date>(() =>
    normalizeDateValue(defaultValue, { min, max, precision, minuteStep }),
  );

  const normalizedDate = useMemo(
    () =>
      normalizeDateValue(value !== undefined ? value : internalDate, {
        min,
        max,
        precision,
        minuteStep,
      }),
    [value, internalDate, min, max, precision, minuteStep],
  );

  const { columns, values, headers } = useMemo(
    () =>
      buildDatePickerColumns(normalizedDate, {
        min,
        max,
        precision,
        minuteStep,
        columnHeaders,
        renderLabel,
      }),
    [normalizedDate, min, max, precision, minuteStep, columnHeaders, renderLabel],
  );

  const columnTypes = useMemo(() => getDateColumnTypes(precision), [precision]);
  const { minDate, maxDate } = useMemo(() => resolveDateBounds(min, max), [min, max]);
  const step = useMemo(() => normalizeMinuteStep(minuteStep), [minuteStep]);

  const handlePickerChange = (nextValues: PickerOptionValue[]) => {
    const partMap: Record<string, number> = {
      year: normalizedDate.getFullYear(),
      month: normalizedDate.getMonth() + 1,
      day: normalizedDate.getDate(),
      hour: normalizedDate.getHours(),
      minute: normalizedDate.getMinutes(),
      second: normalizedDate.getSeconds(),
    };

    for (let i = 0; i < columnTypes.length; i++) {
      const colType = columnTypes[i];
      const val = nextValues[i];
      if (colType && typeof val === 'number' && Number.isFinite(val)) {
        partMap[colType] = val;
      }
    }

    const nextDate = clampDateParts(
      {
        year: partMap.year ?? normalizedDate.getFullYear(),
        month: partMap.month ?? 1,
        day: partMap.day ?? 1,
        hour: partMap.hour ?? 0,
        minute: partMap.minute ?? 0,
        second: partMap.second ?? 0,
      },
      minDate,
      maxDate,
      step,
      { precision, min, max },
    );

    if (value === undefined) {
      setInternalDate(nextDate);
    }
    onChange?.(nextDate);
  };

  const classes = ['leaf-m-date-picker', className].filter(Boolean).join(' ');

  return (
    <PickerView
      columns={columns}
      columnHeaders={headers}
      value={values}
      onChange={handlePickerChange}
      itemHeight={itemHeight}
      visibleItemCount={visibleItemCount}
      className={classes}
      style={style}
    />
  );
}
