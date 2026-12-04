import type { CSSProperties } from 'react';
import { useBreakpoint } from '../config-provider/helpers';

export type ChoiceBreakpoint = 'xs' | 'sm' | 'md' | 'lg' | 'xl';
export type ChoiceColumns = number | Partial<Record<ChoiceBreakpoint, number>>;

const BREAKPOINT_ORDER: readonly ChoiceBreakpoint[] = ['xl', 'lg', 'md', 'sm', 'xs'];

function normalizeColumns(value: number | undefined): number | undefined {
  if (typeof value !== 'number' || !Number.isFinite(value) || value <= 0) return undefined;
  return Math.max(1, Math.floor(value));
}

/** 解析单选/多选卡片网格的列数配置（支持固定数字或响应断点映射）。 */
export function useChoiceColumns(columns: ChoiceColumns | undefined) {
  const responsive = typeof columns === 'object' && columns !== null;
  const breakpoints = useBreakpoint({}, responsive);

  let resolved: number | undefined;
  if (typeof columns === 'number') {
    resolved = normalizeColumns(columns);
  } else if (responsive) {
    for (const key of BREAKPOINT_ORDER) {
      if (breakpoints[key]) {
        const candidate = normalizeColumns(columns[key]);
        if (candidate !== undefined) {
          resolved = candidate;
          break;
        }
      }
    }
    if (resolved === undefined) {
      resolved = normalizeColumns(columns.xs);
    }
  }

  return {
    resolvedColumns: resolved,
    styleVars:
      resolved !== undefined
        ? ({ '--leaf-choice-columns': String(resolved) } as CSSProperties)
        : undefined,
  };
}
