import type { PickerColumn } from '../picker';
import type {
  DatePickerColumnType,
  DatePickerLabelFormatter,
  DatePickerPrecision,
} from './date-picker-types';

const DEFAULT_MIN_DATE = new Date(1990, 0, 1, 0, 0, 0, 0);
const DEFAULT_MAX_DATE = new Date(2040, 11, 31, 23, 59, 0, 0);

const PRECISION_COLUMNS: Record<DatePickerPrecision, readonly DatePickerColumnType[]> = {
  year: ['year'],
  month: ['year', 'month'],
  day: ['year', 'month', 'day'],
  hour: ['year', 'month', 'day', 'hour'],
  minute: ['year', 'month', 'day', 'hour', 'minute'],
  time: ['hour', 'minute'],
  'time-second': ['hour', 'minute', 'second'],
};

const DEFAULT_HEADERS: Record<DatePickerColumnType, string> = {
  year: '年',
  month: '月',
  day: '日',
  hour: '时',
  minute: '分',
  second: '秒',
};

const UNIT_SUFFIXES: Record<DatePickerColumnType, string> = {
  year: '年',
  month: '月',
  day: '日',
  hour: '时',
  minute: '分',
  second: '秒',
};

export interface NormalizeDateOptions {
  min?: Date;
  max?: Date;
  precision?: DatePickerPrecision;
  minuteStep?: number;
}

export interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second?: number;
}

function isValidDate(date: Date | undefined): date is Date {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/** 判断是否为仅选时分或时分秒的纯时间模式 */
export function isTimeOnlyPrecision(precision: DatePickerPrecision = 'day'): boolean {
  return precision === 'time' || precision === 'time-second';
}

/** 获取指定年月的自然天数（month 为 1-12） */
export function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate();
}

function clampNumber(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** 规范化分钟步长，限制在 [1, 59] */
export function normalizeMinuteStep(minuteStep: number | undefined): number {
  if (typeof minuteStep !== 'number' || !Number.isFinite(minuteStep)) return 1;
  return clampNumber(Math.floor(minuteStep), 1, 59);
}

/** 获取精度对应的列类型序列 */
export function getDateColumnTypes(
  precision: DatePickerPrecision = 'day',
): readonly DatePickerColumnType[] {
  return PRECISION_COLUMNS[precision] ?? PRECISION_COLUMNS.day;
}

/** 解析有效的 min/max 边界，保证 max >= min */
export function resolveDateBounds(min?: Date, max?: Date): { minDate: Date; maxDate: Date } {
  const minDate = isValidDate(min) ? min : DEFAULT_MIN_DATE;
  const rawMax = isValidDate(max) ? max : DEFAULT_MAX_DATE;
  const maxDate = rawMax.getTime() < minDate.getTime() ? minDate : rawMax;
  return { minDate, maxDate };
}

function resolveTimeBounds(
  min?: Date,
  max?: Date,
): {
  minH: number;
  minM: number;
  minS: number;
  maxH: number;
  maxM: number;
  maxS: number;
} {
  const minH = isValidDate(min) ? min.getHours() : 0;
  const minM = isValidDate(min) ? min.getMinutes() : 0;
  const minS = isValidDate(min) ? min.getSeconds() : 0;
  const rawMaxH = isValidDate(max) ? max.getHours() : 23;
  const rawMaxM = isValidDate(max) ? max.getMinutes() : 59;
  const rawMaxS = isValidDate(max) ? max.getSeconds() : 59;

  const minTotal = minH * 3600 + minM * 60 + minS;
  const maxTotal = rawMaxH * 3600 + rawMaxM * 60 + rawMaxS;
  if (maxTotal < minTotal) {
    return { minH, minM, minS, maxH: minH, maxM: minM, maxS: minS };
  }
  return { minH, minM, minS, maxH: rawMaxH, maxM: rawMaxM, maxS: rawMaxS };
}

function getMinuteOptions(minMinute: number, maxMinute: number, step: number): number[] {
  const start = Math.ceil(minMinute / step) * step;
  const list: number[] = [];
  for (let m = start; m <= maxMinute; m += step) {
    list.push(m);
  }
  // 极端区间下若步长过滤后为空，至少保留边界起点保证列非空
  if (list.length === 0) {
    list.push(minMinute);
  }
  return list;
}

function snapMinuteToRange(
  minute: number,
  minMinute: number,
  maxMinute: number,
  step: number,
): number {
  const validMinutes = getMinuteOptions(minMinute, maxMinute, step);
  let best = validMinutes[0] ?? minMinute;
  let bestDistance = Math.abs(minute - best);
  for (const candidate of validMinutes) {
    const distance = Math.abs(minute - candidate);
    if (distance < bestDistance) {
      best = candidate;
      bestDistance = distance;
    }
  }
  return best;
}

/** 纯时间模式下保留年月日不变，仅对时、分、秒按边界与步长钳制 */
function clampTimeOnlyParts(
  parts: DateParts,
  min: Date | undefined,
  max: Date | undefined,
  precision: DatePickerPrecision,
  step: number,
): Date {
  const { minH, minM, minS, maxH, maxM, maxS } = resolveTimeBounds(min, max);
  const hour = clampNumber(parts.hour, minH, maxH);

  const minMinute = hour === minH ? minM : 0;
  const maxMinute = hour === maxH ? maxM : 59;
  const minute = snapMinuteToRange(parts.minute, minMinute, maxMinute, step);

  let second = 0;
  if (precision === 'time-second') {
    const minSecond = hour === minH && minute === minMinute ? minS : 0;
    const maxSecond = hour === maxH && minute === maxMinute ? maxS : 59;
    second = clampNumber(parts.second ?? 0, minSecond, maxSecond);
  }

  return new Date(parts.year, parts.month - 1, parts.day, hour, minute, second, 0);
}

/** 按精度与边界层级钳制日期（处理闰年、月末日期溢出及纯时间模式边界） */
export function normalizeDateValue(
  candidate: Date | undefined,
  options: NormalizeDateOptions = {},
): Date {
  const { min, max, precision = 'day', minuteStep = 1 } = options;
  const step = normalizeMinuteStep(minuteStep);
  const source = isValidDate(candidate) ? candidate : new Date();

  if (isTimeOnlyPrecision(precision)) {
    return clampTimeOnlyParts(
      {
        year: source.getFullYear(),
        month: source.getMonth() + 1,
        day: source.getDate(),
        hour: source.getHours(),
        minute: source.getMinutes(),
        second: precision === 'time-second' ? source.getSeconds() : 0,
      },
      min,
      max,
      precision,
      step,
    );
  }

  const { minDate, maxDate } = resolveDateBounds(min, max);
  const columns = getDateColumnTypes(precision);

  return clampDateParts(
    {
      year: source.getFullYear(),
      month: columns.includes('month') ? source.getMonth() + 1 : 1,
      day: columns.includes('day') ? source.getDate() : 1,
      hour: columns.includes('hour') ? source.getHours() : 0,
      minute: columns.includes('minute') ? source.getMinutes() : 0,
    },
    minDate,
    maxDate,
    step,
  );
}

/** 按年 -> 月 -> 日 -> 时 -> 分层级约束返回合法 Date；纯时间模式下保持原年月日 */
export function clampDateParts(
  parts: DateParts,
  minDate: Date,
  maxDate: Date,
  step: number,
  options?: { precision?: DatePickerPrecision; min?: Date; max?: Date },
): Date {
  if (options?.precision && isTimeOnlyPrecision(options.precision)) {
    return clampTimeOnlyParts(parts, options.min, options.max, options.precision, step);
  }

  const minYear = minDate.getFullYear();
  const maxYear = maxDate.getFullYear();
  const year = clampNumber(parts.year, minYear, maxYear);

  const minMonth = year === minYear ? minDate.getMonth() + 1 : 1;
  const maxMonth = year === maxYear ? maxDate.getMonth() + 1 : 12;
  const month = clampNumber(parts.month, minMonth, maxMonth);

  const monthDays = getDaysInMonth(year, month);
  const minDay = year === minYear && month === minMonth ? minDate.getDate() : 1;
  const maxDay =
    year === maxYear && month === maxMonth ? Math.min(monthDays, maxDate.getDate()) : monthDays;
  const day = clampNumber(parts.day, minDay, maxDay);

  const minHour = year === minYear && month === minMonth && day === minDay ? minDate.getHours() : 0;
  const maxHour =
    year === maxYear && month === maxMonth && day === maxDay ? maxDate.getHours() : 23;
  const hour = clampNumber(parts.hour, minHour, maxHour);

  const minMinute =
    year === minYear && month === minMonth && day === minDay && hour === minHour
      ? minDate.getMinutes()
      : 0;
  const maxMinute =
    year === maxYear && month === maxMonth && day === maxDay && hour === maxHour
      ? maxDate.getMinutes()
      : 59;
  const minute = snapMinuteToRange(parts.minute, minMinute, maxMinute, step);

  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

function defaultFormatLabel(
  type: DatePickerColumnType,
  value: number,
  withUnitSuffix: boolean,
): string {
  const text = type === 'year' ? String(value) : String(value).padStart(2, '0');
  return withUnitSuffix ? `${text}${UNIT_SUFFIXES[type]}` : text;
}

/** 构建日期/时间各列选项以及当前选中值数组 */
export function buildDatePickerColumns(
  currentDate: Date,
  options: {
    min?: Date;
    max?: Date;
    precision?: DatePickerPrecision;
    minuteStep?: number;
    columnHeaders?: boolean | readonly React.ReactNode[];
    renderLabel?: DatePickerLabelFormatter;
  },
): {
  columns: PickerColumn[];
  values: number[];
  headers: readonly React.ReactNode[] | undefined;
} {
  const {
    min,
    max,
    precision = 'day',
    minuteStep = 1,
    columnHeaders = true,
    renderLabel,
  } = options;
  const step = normalizeMinuteStep(minuteStep);
  const columnTypes = getDateColumnTypes(precision);
  const timeOnly = isTimeOnlyPrecision(precision);

  const year = currentDate.getFullYear();
  const month = currentDate.getMonth() + 1;
  const day = currentDate.getDate();
  const hour = currentDate.getHours();
  const minute = currentDate.getMinutes();
  const second = currentDate.getSeconds();

  const { minDate, maxDate } = resolveDateBounds(min, max);
  const minYear = minDate.getFullYear();
  const maxYear = maxDate.getFullYear();
  const minMonth = year === minYear ? minDate.getMonth() + 1 : 1;
  const maxMonth = year === maxYear ? maxDate.getMonth() + 1 : 12;
  const monthDays = getDaysInMonth(year, month);
  const minDay = year === minYear && month === minMonth ? minDate.getDate() : 1;
  const maxDay =
    year === maxYear && month === maxMonth ? Math.min(monthDays, maxDate.getDate()) : monthDays;

  let minHour: number;
  let maxHour: number;
  let minMinute: number;
  let maxMinute: number;
  let minSecond = 0;
  let maxSecond = 59;

  if (timeOnly) {
    const timeBounds = resolveTimeBounds(min, max);
    minHour = timeBounds.minH;
    maxHour = timeBounds.maxH;
    minMinute = hour === minHour ? timeBounds.minM : 0;
    maxMinute = hour === maxHour ? timeBounds.maxM : 59;
    minSecond = hour === minHour && minute === minMinute ? timeBounds.minS : 0;
    maxSecond = hour === maxHour && minute === maxMinute ? timeBounds.maxS : 59;
  } else {
    minHour = year === minYear && month === minMonth && day === minDay ? minDate.getHours() : 0;
    maxHour = year === maxYear && month === maxMonth && day === maxDay ? maxDate.getHours() : 23;
    minMinute =
      year === minYear && month === minMonth && day === minDay && hour === minHour
        ? minDate.getMinutes()
        : 0;
    maxMinute =
      year === maxYear && month === maxMonth && day === maxDay && hour === maxHour
        ? maxDate.getMinutes()
        : 59;
  }

  const showHeaders = columnHeaders !== false;
  const formatCell = (type: DatePickerColumnType, val: number) =>
    renderLabel ? renderLabel(type, val) : defaultFormatLabel(type, val, !showHeaders);

  const columns: PickerColumn[] = [];
  const values: number[] = [];

  for (const colType of columnTypes) {
    if (colType === 'year') {
      const col: PickerColumn = Array.from({ length: maxYear - minYear + 1 }, (_, idx) => {
        const val = minYear + idx;
        return { value: val, label: formatCell('year', val) };
      });
      columns.push(col);
      values.push(year);
    } else if (colType === 'month') {
      const col: PickerColumn = Array.from({ length: maxMonth - minMonth + 1 }, (_, idx) => {
        const val = minMonth + idx;
        return { value: val, label: formatCell('month', val) };
      });
      columns.push(col);
      values.push(month);
    } else if (colType === 'day') {
      const col: PickerColumn = Array.from({ length: maxDay - minDay + 1 }, (_, idx) => {
        const val = minDay + idx;
        return { value: val, label: formatCell('day', val) };
      });
      columns.push(col);
      values.push(day);
    } else if (colType === 'hour') {
      const col: PickerColumn = Array.from({ length: maxHour - minHour + 1 }, (_, idx) => {
        const val = minHour + idx;
        return { value: val, label: formatCell('hour', val) };
      });
      columns.push(col);
      values.push(hour);
    } else if (colType === 'minute') {
      const minuteList = getMinuteOptions(minMinute, maxMinute, step);
      const col: PickerColumn = minuteList.map((val) => ({
        value: val,
        label: formatCell('minute', val),
      }));
      columns.push(col);
      values.push(minute);
    } else {
      const col: PickerColumn = Array.from({ length: maxSecond - minSecond + 1 }, (_, idx) => {
        const val = minSecond + idx;
        return { value: val, label: formatCell('second', val) };
      });
      columns.push(col);
      values.push(second);
    }
  }

  let headers: readonly React.ReactNode[] | undefined;
  if (Array.isArray(columnHeaders)) {
    headers = columnHeaders;
  } else if (columnHeaders === true) {
    headers = columnTypes.map((colType) => DEFAULT_HEADERS[colType]);
  }

  return { columns, values, headers };
}
