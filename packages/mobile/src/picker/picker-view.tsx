import { type CSSProperties, type ReactNode, useCallback, useState } from 'react';
import { Result } from '../result/result';
import { computePickerStageHeight, PickerColumnView, resolveColumnIndex } from './picker-column';
import type { PickerColumn, PickerOption, PickerOptionValue } from './picker-types';

export interface PickerViewProps {
  /** 多列选项配置 */
  columns: readonly PickerColumn[];
  /** 可选列标题，按列序号居中对齐展示 */
  columnHeaders?: readonly ReactNode[];
  /** 受控选中值数组 */
  value?: readonly PickerOptionValue[];
  /** 非受控默认选中值数组 */
  defaultValue?: readonly PickerOptionValue[];
  /** 选中项变化时触发 */
  onChange?: (value: PickerOptionValue[], selectedOptions: Array<PickerOption | undefined>) => void;
  /** 空数据主文案，默认「暂无可选项」 */
  emptyText?: ReactNode;
  /** 空数据补充描述 */
  emptyDescription?: ReactNode;
  /** 单项高度（px），默认 44 */
  itemHeight?: number;
  /** 可见行数（建议奇数），默认 7 */
  visibleItemCount?: number;
  className?: string;
  style?: CSSProperties;
}

/** 根据当前列定义规范化各列选中值 */
export function normalizePickerValues(
  columns: readonly PickerColumn[],
  rawValues?: readonly PickerOptionValue[],
): {
  values: PickerOptionValue[];
  selectedOptions: Array<PickerOption | undefined>;
} {
  const values: PickerOptionValue[] = [];
  const selectedOptions: Array<PickerOption | undefined> = [];

  for (let i = 0; i < columns.length; i += 1) {
    const column = columns[i] ?? [];
    const targetVal = rawValues?.[i];
    const index = resolveColumnIndex(column, targetVal);
    const option = index >= 0 ? column[index] : undefined;
    if (option) {
      values.push(option.value);
      selectedOptions.push(option);
    } else if (targetVal !== undefined) {
      values.push(targetVal);
      selectedOptions.push(undefined);
    }
  }

  return { values, selectedOptions };
}

/**
 * 移动端内嵌滚轮选择器视图，采用连续 3D 圆柱透视与透明渐变遮罩，
 * 可自由融入任何表面或配合 Popup 使用；列为空时展示 Result 空数据状态。
 */
export function PickerView({
  columns,
  columnHeaders,
  value,
  defaultValue,
  onChange,
  emptyText = '暂无可选项',
  emptyDescription,
  itemHeight = 44,
  visibleItemCount = 7,
  className,
  style,
}: PickerViewProps) {
  const [internalValue, setInternalValue] = useState<PickerOptionValue[]>(
    () => normalizePickerValues(columns, defaultValue).values,
  );
  const [draggingColumns, setDraggingColumns] = useState<Record<number, boolean>>({});

  const isEmpty = columns.length === 0 || columns.every((column) => column.length === 0);
  const isControlled = value !== undefined;
  const resolved = normalizePickerValues(columns, isControlled ? value : internalValue);
  const viewHeight = computePickerStageHeight(itemHeight, visibleItemCount);

  const handleDraggingChange = useCallback((colIdx: number, active: boolean) => {
    setDraggingColumns((prev) => {
      if (Boolean(prev[colIdx]) === active) return prev;
      return { ...prev, [colIdx]: active };
    });
  }, []);

  const anyDragging = Object.values(draggingColumns).some(Boolean);

  const handleColumnSelect = (columnIndex: number, nextColValue: PickerOptionValue) => {
    const draftValues = [...resolved.values];
    draftValues[columnIndex] = nextColValue;
    const normalized = normalizePickerValues(columns, draftValues);

    if (!isControlled) {
      setInternalValue(normalized.values);
    }
    onChange?.(normalized.values, normalized.selectedOptions);
  };

  const hasHeaders = Boolean(columnHeaders && columnHeaders.length > 0);
  const classes = ['leaf-m-picker-view', className].filter(Boolean).join(' ');

  if (isEmpty) {
    return (
      <div className={classes} style={style}>
        <div className="leaf-m-picker__empty" style={{ minHeight: `${viewHeight}px` }}>
          <Result status="empty" compact title={emptyText} description={emptyDescription} />
        </div>
      </div>
    );
  }

  return (
    <div className={classes} style={style} data-dragging={anyDragging ? 'true' : undefined}>
      {hasHeaders ? (
        <div className="leaf-m-picker__headers" aria-hidden="true">
          {columns.map((_column, columnIndex) => (
            <div
              // biome-ignore lint/suspicious/noArrayIndexKey: 列标题槽位顺序与列一一对应。
              key={`hdr-${columnIndex}`}
              className="leaf-m-picker__header-cell"
            >
              {columnHeaders?.[columnIndex]}
            </div>
          ))}
        </div>
      ) : null}

      <div className="leaf-m-picker__stage" style={{ height: `${viewHeight}px` }}>
        <div
          className="leaf-m-picker__indicator"
          style={{ height: `${itemHeight}px` }}
          aria-hidden="true"
        />
        <div className="leaf-m-picker__columns">
          {columns.map((column, columnIndex) => (
            <PickerColumnView
              // biome-ignore lint/suspicious/noArrayIndexKey: 滚轮列槽位顺序固定，级联更新选项时不重建节点。
              key={`col-${columnIndex}`}
              columnIndex={columnIndex}
              options={column}
              value={resolved.values[columnIndex]}
              itemHeight={itemHeight}
              visibleItemCount={visibleItemCount}
              onSelect={(nextVal) => handleColumnSelect(columnIndex, nextVal)}
              onDraggingChange={handleDraggingChange}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
