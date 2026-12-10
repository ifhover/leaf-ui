import type { CalendarMode, CalendarValue } from './calendar-types';

const SUNDAY_FIRST = ['日', '一', '二', '三', '四', '五', '六'] as const;
const MONDAY_FIRST = ['一', '二', '三', '四', '五', '六', '日'] as const;

export function isValidCalendarDate(date: unknown): date is Date {
  return date instanceof Date && !Number.isNaN(date.getTime());
}

/** 归一化为当日 00:00:00 */
export function startOfCalendarDay(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), 0, 0, 0, 0);
}

/** 归一化为当月 1 日 */
export function startOfCalendarMonth(date: Date): Date {
  return new Date(date.getFullYear(), date.getMonth(), 1, 0, 0, 0, 0);
}

/** 生成用于比较日期先后的整数标识 YYYYMMDD */
export function toDayNumber(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

export function compareCalendarDay(a: Date, b: Date): number {
  return toDayNumber(a) - toDayNumber(b);
}

export function isSameCalendarDay(a: Date | null | undefined, b: Date | null | undefined): boolean {
  if (!a || !b) return false;
  return toDayNumber(a) === toDayNumber(b);
}

/** 获取指定偏移月数后的月份首页 */
export function addCalendarMonths(monthDate: Date, delta: number): Date {
  return new Date(monthDate.getFullYear(), monthDate.getMonth() + delta, 1, 0, 0, 0, 0);
}

/** 获取星期表头文案 */
export function getWeekdayLabels(weekStartsOn: 0 | 1): readonly string[] {
  return weekStartsOn === 1 ? MONDAY_FIRST : SUNDAY_FIRST;
}

/** 构建当月 7 列日期网格（非本月前后空位填充 null） */
export function buildMonthGridCells(monthDate: Date, weekStartsOn: 0 | 1): Array<Date | null> {
  const year = monthDate.getFullYear();
  const month = monthDate.getMonth();
  const firstDay = new Date(year, month, 1);
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const leadingCount = (firstDay.getDay() - weekStartsOn + 7) % 7;
  const cells: Array<Date | null> = [];

  for (let i = 0; i < leadingCount; i += 1) {
    cells.push(null);
  }
  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push(new Date(year, month, day, 0, 0, 0, 0));
  }
  while (cells.length % 7 !== 0) {
    cells.push(null);
  }
  return cells;
}

/** 判断某日是否禁用 */
export function isCalendarDayDisabled(
  date: Date,
  min?: Date,
  max?: Date,
  disabledDate?: (date: Date) => boolean,
): boolean {
  if (isValidCalendarDate(min) && compareCalendarDay(date, min) < 0) {
    return true;
  }
  if (isValidCalendarDate(max) && compareCalendarDay(date, max) > 0) {
    return true;
  }
  return Boolean(disabledDate?.(date));
}

/** 判断某月是否晚于或等于 min 所在月 */
export function canNavigatePrevMonth(monthDate: Date, min?: Date): boolean {
  if (!isValidCalendarDate(min)) return true;
  const prev = addCalendarMonths(monthDate, -1);
  const prevMonthNum = prev.getFullYear() * 12 + prev.getMonth();
  const minMonthNum = min.getFullYear() * 12 + min.getMonth();
  return prevMonthNum >= minMonthNum;
}

/** 判断某月是否早于或等于 max 所在月 */
export function canNavigateNextMonth(monthDate: Date, max?: Date): boolean {
  if (!isValidCalendarDate(max)) return true;
  const next = addCalendarMonths(monthDate, 1);
  const nextMonthNum = next.getFullYear() * 12 + next.getMonth();
  const maxMonthNum = max.getFullYear() * 12 + max.getMonth();
  return nextMonthNum <= maxMonthNum;
}

/** 从 CalendarValue 中解析初始展示月份 */
export function resolveInitialMonth(
  value: CalendarValue | undefined,
  min?: Date,
  max?: Date,
): Date {
  let seed: Date | undefined;
  if (Array.isArray(value) && isValidCalendarDate(value[0])) {
    seed = value[0];
  } else if (isValidCalendarDate(value)) {
    seed = value;
  } else {
    seed = new Date();
  }

  let normalized = startOfCalendarMonth(seed);
  if (isValidCalendarDate(min) && compareCalendarDay(normalized, startOfCalendarMonth(min)) < 0) {
    normalized = startOfCalendarMonth(min);
  }
  if (isValidCalendarDate(max) && compareCalendarDay(normalized, startOfCalendarMonth(max)) > 0) {
    normalized = startOfCalendarMonth(max);
  }
  return normalized;
}

/** 检查区间值是否为完整的二元组 */
export function isCompleteRangeValue(value: CalendarValue | undefined): value is [Date, Date] {
  return (
    Array.isArray(value) &&
    value.length === 2 &&
    isValidCalendarDate(value[0]) &&
    isValidCalendarDate(value[1])
  );
}

/** 格式化日历标题年月 */
export function formatMonthTitle(monthDate: Date): string {
  return `${monthDate.getFullYear()} 年 ${monthDate.getMonth() + 1} 月`;
}

/** 判断某个受控/非受控 CalendarValue 是否满足提交条件 */
export function isCalendarValueReady(
  mode: CalendarMode,
  value: CalendarValue | undefined,
): boolean {
  if (mode === 'range') {
    return isCompleteRangeValue(value);
  }
  return isValidCalendarDate(value);
}
