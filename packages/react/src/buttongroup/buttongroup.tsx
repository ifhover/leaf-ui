import { LoaderCircle } from 'lucide-react';
import {
  type ButtonHTMLAttributes,
  forwardRef,
  type HTMLAttributes,
  type MouseEvent,
  useCallback,
  useMemo,
  useState,
} from 'react';
import { type ButtonSize, type ButtonVariant, toIconButtonSize } from '../button/button';
import { useComponentProps } from '../config-provider/component-defaults';
import { ButtonGroupContext, useButtonGroup } from '../shared/button-group-context';
import { classes } from '../shared/classes';

export type ButtonGroupSize = 'xs' | 'sm' | 'md';

export interface ButtonGroupProps extends Omit<HTMLAttributes<HTMLDivElement>, 'defaultValue'> {
  /** 统一设置组内按钮尺寸，并将 `size="icon"` 自动适配为对应图标方按钮尺寸。 @default 'md' */
  size?: ButtonGroupSize;
  /** 统一设置组内按钮外观；子按钮显式指定 `variant` 或 `danger` 时以子按钮为准。 */
  variant?: ButtonVariant;
  /** 禁用整组控件与组内操作。 */
  disabled?: boolean;
  /** 相邻按钮紧贴连接。 @default true */
  attached?: boolean;
  /** 启用组级多选模式；未开启时作为单选按钮组。 @default false */
  multiple?: boolean;
  /** 组级受控选中值；单选模式为字符串，多选模式为字符串数组。 */
  value?: string | readonly string[];
  /** 组级初始选中值；单选模式为字符串，多选模式为字符串数组。 */
  defaultValue?: string | readonly string[];
  /** 组级选中值变化回调。 */
  onValueChange?: (value: string | string[]) => void;
}

export interface ButtonGroupItemProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** 在组级选中模式下的唯一值。 */
  value?: string;
  /** 显式指定单项选中态；优先于组级受控或非受控选中。 */
  selected?: boolean;
  /** 按钮尺寸或纯图标正方形尺寸；未指定时继承分组尺寸。 */
  size?: ButtonSize;
  /** 显示加载指示器并禁用当前项。 */
  loading?: boolean;
}

function normalizeSingleValue(value: string | readonly string[] | undefined): string | undefined {
  if (typeof value === 'string') return value;
  if (Array.isArray(value)) return value[0];
  return undefined;
}

function normalizeMultipleValue(value: string | readonly string[] | undefined): string[] {
  if (Array.isArray(value)) return [...value];
  if (typeof value === 'string') return [value];
  return [];
}

/** Internal rendering primitive for ButtonGroup. */
export const ButtonGroupControl = forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroupControl(rawProps: ButtonGroupProps, ref) {
    const {
      size,
      variant,
      disabled,
      attached = true,
      multiple = false,
      value,
      defaultValue,
      onValueChange,
      children,
      className,
      ...props
    } = rawProps;

    const selectionMode =
      value !== undefined || defaultValue !== undefined || onValueChange !== undefined;
    const isControlled = value !== undefined;

    const [internalSingle, setInternalSingle] = useState<string | undefined>(() =>
      normalizeSingleValue(defaultValue),
    );
    const [internalMultiple, setInternalMultiple] = useState<string[]>(() =>
      normalizeMultipleValue(defaultValue),
    );

    const resolvedSingle = isControlled ? normalizeSingleValue(value) : internalSingle;
    const resolvedMultiple = isControlled ? normalizeMultipleValue(value) : internalMultiple;

    const isSelected = useCallback(
      (itemValue: string) =>
        multiple ? resolvedMultiple.includes(itemValue) : resolvedSingle === itemValue,
      [multiple, resolvedMultiple, resolvedSingle],
    );

    const toggleValue = useCallback(
      (itemValue: string) => {
        if (multiple) {
          const next = resolvedMultiple.includes(itemValue)
            ? resolvedMultiple.filter((entry) => entry !== itemValue)
            : [...resolvedMultiple, itemValue];
          if (!isControlled) setInternalMultiple(next);
          onValueChange?.(next);
          return;
        }
        if (resolvedSingle === itemValue) return;
        if (!isControlled) setInternalSingle(itemValue);
        onValueChange?.(itemValue);
      },
      [isControlled, multiple, onValueChange, resolvedMultiple, resolvedSingle],
    );

    const contextValue = useMemo(
      () => ({
        size,
        variant,
        disabled,
        attached,
        multiple,
        selectionMode,
        isSelected,
        toggleValue,
      }),
      [attached, disabled, isSelected, multiple, selectionMode, size, toggleValue, variant],
    );

    const visualSize = size ?? 'md';
    const isFilledVariant = variant === 'solid' || variant === 'danger' || variant === 'ghost';

    return (
      <div
        {...props}
        ref={ref}
        role={props.role ?? 'group'}
        data-size={visualSize}
        data-disabled={disabled ? '' : undefined}
        className={classes(
          'leaf-button-group',
          `leaf-button-group--${visualSize}`,
          attached && 'leaf-button-group--attached',
          isFilledVariant && 'leaf-button-group--filled',
          className,
        )}
      >
        <ButtonGroupContext.Provider value={contextValue}>{children}</ButtonGroupContext.Provider>
      </div>
    );
  },
);
ButtonGroupControl.displayName = 'ButtonGroupControl';

export const ButtonGroup = forwardRef<HTMLDivElement, ButtonGroupProps>(
  function ButtonGroup(rawProps, ref) {
    const props = useComponentProps('ButtonGroup', rawProps);
    return <ButtonGroupControl {...props} ref={ref} />;
  },
);
ButtonGroup.displayName = 'ButtonGroup';

/** Internal rendering primitive for ButtonGroupItem. */
export const ButtonGroupItemControl = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(
  function ButtonGroupItemControl(rawProps: ButtonGroupItemProps, ref) {
    const group = useButtonGroup();
    const {
      value,
      selected,
      size: rawSize,
      loading = false,
      disabled = false,
      type = 'button',
      className,
      children,
      onClick,
      'aria-busy': ariaBusy,
      'aria-pressed': ariaPressed,
      ...props
    } = rawProps;

    const resolvedSize: ButtonSize =
      rawSize === 'icon' ? toIconButtonSize(group?.size) : (rawSize ?? group?.size ?? 'md');
    const resolvedDisabled = Boolean(group?.disabled || disabled);
    const isInteractiveDisabled = resolvedDisabled || loading;
    const isSelectable =
      selected !== undefined || Boolean(group?.selectionMode && value !== undefined);
    const isSelected =
      selected !== undefined
        ? selected
        : value !== undefined
          ? Boolean(group?.isSelected?.(value))
          : false;

    const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
      if (isInteractiveDisabled) return;
      onClick?.(event);
      if (
        !event.defaultPrevented &&
        selected === undefined &&
        value !== undefined &&
        group?.selectionMode
      ) {
        group.toggleValue?.(value);
      }
    };

    return (
      <button
        {...props}
        ref={ref}
        type={type}
        disabled={isInteractiveDisabled}
        aria-busy={loading || ariaBusy}
        aria-pressed={ariaPressed ?? (isSelectable ? isSelected : undefined)}
        data-selected={isSelected ? '' : undefined}
        data-loading={loading ? '' : undefined}
        className={classes(
          'leaf-button-group__item',
          `leaf-button-group__item--${resolvedSize}`,
          isSelected && 'leaf-button-group__item--selected',
          className,
        )}
        onClick={handleClick}
      >
        {loading && (
          <LoaderCircle
            className="leaf-button-group__spinner"
            data-icon="inline-start"
            aria-hidden="true"
          />
        )}
        {children}
      </button>
    );
  },
);
ButtonGroupItemControl.displayName = 'ButtonGroupItemControl';

export const ButtonGroupItem = forwardRef<HTMLButtonElement, ButtonGroupItemProps>(
  function ButtonGroupItem(rawProps, ref) {
    const props = useComponentProps('ButtonGroupItem', rawProps);
    return <ButtonGroupItemControl {...props} ref={ref} />;
  },
);
ButtonGroupItem.displayName = 'ButtonGroupItem';
