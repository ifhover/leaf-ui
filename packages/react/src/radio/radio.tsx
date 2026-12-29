import {
  type ChangeEventHandler,
  type FieldsetHTMLAttributes,
  forwardRef,
  type InputHTMLAttributes,
  type ReactNode,
  useId,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useFormField } from '../form/form';
import {
  ChoiceControl,
  type ChoiceIndicatorContext,
  type ChoiceRenderContext,
} from '../shared/choice';
import { classes } from '../shared/classes';
import type { ControlSize } from '../shared/types';
export interface RadioProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: ControlSize;
  render?: (context: ChoiceRenderContext) => ReactNode;
  renderIndicator?: (context: ChoiceIndicatorContext) => ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
}
export const RadioControl = forwardRef<HTMLInputElement, RadioProps>(
  function RadioControl(props, ref) {
    return (
      <ChoiceControl
        {...props}
        type="radio"
        inputRef={ref}
        marks={<span className="leaf-radio__mark" aria-hidden="true" />}
      />
    );
  },
);
RadioControl.displayName = 'RadioControl';
export interface RadioOption {
  label: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  extra?: ReactNode;
  value: string;
  disabled?: boolean;
}
export interface RadioGroupProps
  extends Omit<
    FieldsetHTMLAttributes<HTMLFieldSetElement>,
    'onChange' | 'defaultValue' | 'children'
  > {
  options: readonly RadioOption[];
  value?: string;
  defaultValue?: string;
  name?: string;
  label?: ReactNode;
  size?: ControlSize;
  render?: (context: ChoiceRenderContext) => ReactNode;
  renderIndicator?: (context: ChoiceIndicatorContext) => ReactNode;
  direction?: 'horizontal' | 'vertical';
  required?: boolean;
  onChange?: ChangeEventHandler<HTMLInputElement>;
}
export const RadioGroup = forwardRef<HTMLFieldSetElement, RadioGroupProps>(function RadioGroup(
  rawProps: RadioGroupProps,
  ref,
) {
  const {
    options,
    value,
    defaultValue,
    name,
    label,
    size = 'md',
    render,
    renderIndicator,
    direction = 'horizontal',
    required,
    onChange,
    disabled: disabledProp,
    className,
    style,
    ...props
  } = useComponentProps('RadioGroup', rawProps);
  const id = useId();
  const field = useFormField();
  const disabled = disabledProp || field?.disabled;
  return (
    <fieldset
      {...props}
      ref={ref}
      id={props.id ?? field?.id}
      style={style}
      aria-labelledby={props['aria-labelledby'] ?? (!label ? field?.labelId : undefined)}
      aria-describedby={
        [props['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') || undefined
      }
      aria-invalid={field?.error ? true : props['aria-invalid']}
      tabIndex={-1}
      disabled={disabled}
      className={classes('leaf-radio-group', `leaf-radio-group--${direction}`, className)}
    >
      {label && <legend className="leaf-radio-group__legend">{label}</legend>}
      <div className="leaf-radio-group__options">
        {options.map((option) => (
          <RadioControl
            key={option.value}
            id={`${props.id ?? field?.id ?? id}-${option.value}`}
            size={size}
            render={render}
            renderIndicator={renderIndicator}
            description={option.description}
            icon={option.icon}
            extra={option.extra}
            name={name ?? id}
            form={props.form}
            value={option.value}
            disabled={disabled || option.disabled}
            required={required ?? field?.required}
            checked={value === undefined ? undefined : value === option.value}
            defaultChecked={value === undefined ? defaultValue === option.value : undefined}
            onChange={onChange}
          >
            {option.label}
          </RadioControl>
        ))}
      </div>
    </fieldset>
  );
});
RadioGroup.displayName = 'RadioGroup';

export const Radio = forwardRef<HTMLInputElement, RadioProps>(function Radio(
  rawProps: RadioProps,
  ref,
) {
  const props = useComponentProps('Radio', rawProps);
  return <RadioControl {...props} ref={ref} />;
});
Radio.displayName = 'Radio';
