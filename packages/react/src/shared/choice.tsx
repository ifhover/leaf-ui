import {
  type InputHTMLAttributes,
  type ReactNode,
  type Ref,
  useCallback,
  useEffect,
  useId,
  useRef,
  useSyncExternalStore,
} from 'react';
import { useFormField } from '../form/form';
import { classes } from './classes';
import { useMergedRef } from './field';
import type { ControlSize } from './types';

export interface ChoiceIndicatorContext {
  checked: boolean;
  disabled: boolean;
  indeterminate: boolean;
  value: string;
}

export interface ChoiceRenderContext extends ChoiceIndicatorContext {
  indicator: ReactNode;
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
}

interface ChoiceProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  type: 'checkbox' | 'radio';
  size?: ControlSize;
  description?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
  indeterminate?: boolean;
  inputRef?: Ref<HTMLInputElement>;
  marks: ReactNode;
  render?: (context: ChoiceRenderContext) => ReactNode;
  renderIndicator?: (context: ChoiceIndicatorContext) => ReactNode;
}

export function ChoiceControl({
  type,
  size = 'md',
  description,
  icon,
  extra,
  indeterminate = false,
  inputRef,
  marks,
  render,
  renderIndicator,
  className,
  style,
  disabled: disabledProp,
  children,
  ...props
}: ChoiceProps) {
  const field = useFormField();
  const id = useId();
  const inputId = props.id ?? field?.id ?? id;
  const disabled = Boolean(disabledProp || field?.disabled);
  const input = useRef<HTMLInputElement>(null);
  const ref = useMergedRef(input, inputRef);
  const custom = Boolean(render || renderIndicator);
  const prefix = `leaf-${type}`;
  const { name, form, checked: controlled, defaultChecked } = props;
  const observe = custom && controlled === undefined;

  // A native radio only emits change on the newly selected input. Read both peers
  // from the same form and DOM tree, including radios outside a RadioGroup.
  const subscribe = useCallback(
    (notify: () => void) => {
      const node = input.current;
      if (!node || !observe) return () => {};
      const owner = node.form ?? (form ? node.ownerDocument.getElementById(form) : null);
      const target = type === 'radio' && name ? node.getRootNode() : node;
      const change = (event: Event) => {
        const other = event.target as HTMLInputElement | null;
        if (
          other === node ||
          (other?.type === 'radio' && other.name === node.name && other.form === owner)
        )
          notify();
      };
      const reset = () => queueMicrotask(notify);
      target.addEventListener('change', change, true);
      owner?.addEventListener('reset', reset);
      return () => {
        target.removeEventListener('change', change, true);
        owner?.removeEventListener('reset', reset);
      };
    },
    [observe, type, name, form],
  );
  const initial = () => Boolean(controlled ?? defaultChecked);
  const checked = useSyncExternalStore(
    subscribe,
    () => (observe ? (input.current?.checked ?? initial()) : initial()),
    initial,
  );
  useEffect(() => {
    if (input.current && type === 'checkbox') input.current.indeterminate = indeterminate;
  }, [type, indeterminate]);

  const state = { checked, disabled, indeterminate, value: String(props.value ?? 'on') };
  const native = (
    <input
      {...props}
      id={inputId}
      required={props.required ?? field?.required}
      aria-label={
        props['aria-label'] ?? (render && typeof children === 'string' ? children : undefined)
      }
      aria-labelledby={
        props['aria-labelledby'] ??
        (!render && !props['aria-label'] && children != null ? `${id}-label` : undefined)
      }
      aria-describedby={
        [
          props['aria-describedby'],
          field?.descriptionId,
          description != null && `${id}-description`,
          extra != null && `${id}-extra`,
        ]
          .filter(Boolean)
          .join(' ') || undefined
      }
      aria-invalid={field?.error ? true : props['aria-invalid']}
      ref={ref}
      type={type}
      className={custom ? undefined : `${prefix}__input`}
      disabled={disabled}
    />
  );
  const indicator =
    custom &&
    (renderIndicator ? (
      <span className={`${prefix}__indicator`} aria-hidden="true">
        {renderIndicator(state)}
      </span>
    ) : (
      <span className={`${prefix}__control`} aria-hidden="true">
        <span
          className={`${prefix}__input`}
          data-checked={checked || undefined}
          data-indeterminate={indeterminate || undefined}
          data-disabled={disabled || undefined}
        />
        {marks}
      </span>
    ));
  const descriptionSlot = description != null && (
    <span id={`${id}-description`} className={render ? undefined : `${prefix}__description`}>
      {description}
    </span>
  );
  const extraSlot = extra != null && (
    <span id={`${id}-extra`} className={render ? undefined : `${prefix}__extra`}>
      {extra}
    </span>
  );

  return (
    <label
      htmlFor={inputId}
      className={classes(
        prefix,
        `${prefix}--${size}`,
        !render && description != null && `${prefix}--described`,
        className,
      )}
      style={style}
      data-disabled={disabled ? '' : undefined}
    >
      <span className={custom ? `${prefix}__native` : `${prefix}__control`}>
        {native}
        {!custom && marks}
      </span>
      {render ? (
        render({
          ...state,
          indicator,
          label: children,
          icon,
          description: descriptionSlot,
          extra: extraSlot,
        })
      ) : (
        <>
          {indicator}
          {icon != null && (
            <span className={`${prefix}__icon`} aria-hidden="true">
              {icon}
            </span>
          )}
          {(children != null || description != null) && (
            <span className={`${prefix}__copy`}>
              {children != null && (
                <span id={`${id}-label`} className={`${prefix}__label`}>
                  {children}
                </span>
              )}
              {descriptionSlot}
            </span>
          )}
          {extraSlot}
        </>
      )}
    </label>
  );
}
