import {
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { useFormField } from '../form/form';
import { useFieldValue, useMergedRef } from '../shared/field';
import { getNumberFormat } from '../shared/intl';
import type { ControlSize, ControlStatus, FieldVariant } from '../shared/types';
import { InputNumberFrame } from './frame';
import { ExactInputNumber, type StringInputNumberProps } from './string';

export type InputNumberVariant = 'default' | 'split';

export interface NumericInputNumberProps
  extends Omit<
    InputHTMLAttributes<HTMLInputElement>,
    'type' | 'size' | 'prefix' | 'value' | 'defaultValue' | 'onChange' | 'min' | 'max' | 'step'
  > {
  value?: number | null;
  defaultValue?: number | null;
  onChange?: (value: number | null) => void;
  min?: number;
  max?: number;
  step?: number;
  precision?: number;
  controls?: boolean;
  /** 步进按钮样式；`split` 在输入框左右两侧分别展示减少、增加按钮。 @default 'default' */
  variant?: InputNumberVariant;
  keyboard?: boolean;
  size?: ControlSize;
  fieldVariant?: FieldVariant;
  status?: ControlStatus;
  prefix?: ReactNode;
  suffix?: ReactNode;
  stringMode?: false;
  formatter?: (
    value: number | string | null,
    info: { userTyping: boolean; input: string },
  ) => string;
  parser?: (text: string) => number | string;
  grouping?: boolean;
  locale?: string;
}
const parse = (text: string): number | null => {
  if (!text.trim() || !/^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i.test(text.trim()))
    return null;
  const value = Number(text);
  return Number.isFinite(value) ? value : null;
};
const decimals = (value: number) => {
  const [base = '', exponent = '0'] = String(value).toLowerCase().split('e');
  return Math.max(0, (base.split('.')[1]?.length ?? 0) - Number(exponent));
};
const NumericInputNumber = forwardRef<HTMLInputElement, NumericInputNumberProps>(
  function NumericInputNumber(
    {
      value,
      defaultValue = null,
      onChange,
      min = -Infinity,
      max = Infinity,
      step = 1,
      precision,
      controls = true,
      variant = 'default',
      keyboard = true,
      size = 'md',
      fieldVariant,
      status: statusProp,
      prefix,
      suffix,
      stringMode: _stringMode,
      formatter,
      parser,
      grouping,
      locale: numberLocale,
      className,
      style,
      disabled: disabledProp,
      readOnly,
      onBlur,
      onKeyDown,
      onFocus,
      ...props
    },
    forwardedRef,
  ) {
    const field = useFormField();
    const { messages, locale } = useLeafConfig();
    const symbols = getNumberFormat(numberLocale ?? locale).formatToParts(10000.1);
    const group = symbols.find((part) => part.type === 'group')?.value ?? ',';
    const decimal = symbols.find((part) => part.type === 'decimal')?.value ?? '.';
    const parseInput = useCallback(
      (text: string) =>
        parse(
          parser
            ? String(parser(text))
            : grouping
              ? text.split(group).join('').replace(decimal, '.')
              : text,
        ),
      [parser, grouping, group, decimal],
    );
    const input = useRef<HTMLInputElement>(null);
    const ref = useMergedRef(input, forwardedRef);
    const disabled = disabledProp || field?.disabled;
    const status = statusProp ?? (field?.error ? 'error' : undefined);
    const [current, setCurrent] = useFieldValue(value, defaultValue, input, props.form);
    const digits =
      precision === undefined ? undefined : Math.max(0, Math.min(15, Math.trunc(precision)));
    const format = useCallback(
      (number: number | null) =>
        formatter
          ? formatter(number, { userTyping: false, input: '' })
          : grouping && number !== null
            ? getNumberFormat(numberLocale ?? locale, {
                minimumFractionDigits: digits,
                maximumFractionDigits: digits ?? 15,
              }).format(number)
            : number == null || !Number.isFinite(number)
              ? ''
              : digits === undefined
                ? String(number)
                : number.toFixed(digits),
      [formatter, grouping, numberLocale, locale, digits],
    );
    const [draft, setDraft] = useState(() => format(current));
    const editing = useRef(false);
    const inputChanged = useRef(false);
    useEffect(() => {
      if (inputChanged.current && input.current?.value === draft) {
        inputChanged.current = false;
        input.current?.dispatchEvent(new Event('input', { bubbles: true }));
      }
    }, [draft]);
    useEffect(() => {
      setDraft((text) =>
        editing.current && parseInput(text) === current
          ? text
          : current == null || !Number.isFinite(current)
            ? ''
            : format(current),
      );
    }, [current, format, parseInput]);
    useEffect(() => {
      const form = input.current?.form;
      if (!form) return;
      const reset = (event: Event) =>
        queueMicrotask(() => {
          if (!event.defaultPrevented && value === undefined) {
            editing.current = false;
            setDraft(format(defaultValue));
          }
        });
      form.addEventListener('reset', reset);
      return () => form.removeEventListener('reset', reset);
    }, [value, defaultValue, format]);
    useEffect(() => {
      const number = parseInput(draft);
      input.current?.setCustomValidity(
        draft.trim() && (number === null || number < min || number > max)
          ? messages.inputNumber.invalid
          : '',
      );
    }, [draft, min, max, messages.inputNumber.invalid, parseInput]);
    const emit = (next: number | null) => {
      setCurrent(next);
      if (next !== current) onChange?.(next);
    };
    const normalize = (number: number) =>
      Math.min(max, Math.max(min, digits === undefined ? number : Number(number.toFixed(digits))));
    const commit = () => {
      if (readOnly || disabled) return;
      const number = parseInput(draft);
      const next = !draft.trim() ? null : number === null ? current : normalize(number);
      inputChanged.current = format(next) !== draft;
      setDraft(format(next));
      emit(next);
    };
    const changeBy = (direction: number) => {
      if (disabled || readOnly) return;
      const amount = Number.isFinite(step) && step > 0 ? step : 1;
      const base = parseInput(draft) ?? current ?? 0;
      const places = digits ?? Math.min(15, Math.max(decimals(base), decimals(amount)));
      const next = normalize(Number((base + direction * amount).toFixed(places)));
      inputChanged.current = format(next) !== draft;
      setDraft(format(next));
      emit(next);
      input.current?.focus();
    };
    const number = parseInput(draft);
    return (
      <InputNumberFrame
        variant={variant}
        fieldVariant={fieldVariant}
        size={size}
        status={status}
        disabled={disabled}
        controls={controls}
        prefix={prefix}
        suffix={suffix}
        className={className}
        style={style}
        inputRef={ref}
        triggerRef={input}
        formName={props.name}
        form={props.form}
        formValue={current === null ? '' : String(current)}
        increaseDisabled={disabled || readOnly || (number !== null && number >= max)}
        decreaseDisabled={disabled || readOnly || (number !== null && number <= min)}
        onStep={changeBy}
        inputProps={{
          ...props,
          inputMode: props.inputMode ?? 'decimal',
          id: props.id ?? field?.id,
          name: undefined,
          value: draft,
          required: props.required ?? field?.required,
          disabled,
          readOnly,
          'aria-valuemin': Number.isFinite(min) ? min : undefined,
          'aria-valuemax': Number.isFinite(max) ? max : undefined,
          'aria-valuenow': number ?? undefined,
          'aria-invalid': status === 'error' ? true : props['aria-invalid'],
          'aria-describedby':
            [props['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') ||
            undefined,
          onChange: (event) => {
            const text = event.target.value;
            setDraft(text);
            const next = parseInput(text);
            if (!text.trim()) emit(null);
            else if (next !== null && next >= min && next <= max) emit(next);
          },
          onFocus: (event) => {
            editing.current = true;
            onFocus?.(event);
          },
          onBlur: (event) => {
            editing.current = false;
            commit();
            onBlur?.(event);
          },
          onKeyDown: (event) => {
            onKeyDown?.(event);
            if (event.defaultPrevented || event.nativeEvent.isComposing) return;
            if (event.key === 'Enter') commit();
            if (keyboard && (event.key === 'ArrowUp' || event.key === 'ArrowDown')) {
              event.preventDefault();
              changeBy(event.key === 'ArrowUp' ? 1 : -1);
            }
          },
        }}
      />
    );
  },
);
export type InputNumberProps = NumericInputNumberProps | StringInputNumberProps;
export const InputNumberControl = forwardRef<HTMLInputElement, InputNumberProps>(
  function InputNumberControl(props: InputNumberProps, ref) {
    return props.stringMode ? (
      <ExactInputNumber {...props} ref={ref} />
    ) : (
      <NumericInputNumber {...props} ref={ref} />
    );
  },
);

export const InputNumber = forwardRef<HTMLInputElement, InputNumberProps>(function InputNumber(
  rawProps: InputNumberProps,
  ref,
) {
  const props = useComponentProps('InputNumber', rawProps);
  return <InputNumberControl {...props} ref={ref} />;
});
InputNumber.displayName = 'InputNumber';
