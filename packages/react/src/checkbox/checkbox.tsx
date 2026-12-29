import { Check, Minus } from 'lucide-react';
import { forwardRef, type InputHTMLAttributes, type ReactNode } from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import {
  ChoiceControl,
  type ChoiceIndicatorContext,
  type ChoiceRenderContext,
} from '../shared/choice';
import type { ControlSize } from '../shared/types';
export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, 'size' | 'type'> {
  size?: ControlSize;
  render?: (context: ChoiceRenderContext) => ReactNode;
  renderIndicator?: (context: ChoiceIndicatorContext) => ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  /** Non-interactive supplementary content, such as a status tag. */
  extra?: ReactNode;
  /** Displays mixed selection; it does not change the submitted value. */
  indeterminate?: boolean;
}
export const CheckboxControl = forwardRef<HTMLInputElement, CheckboxProps>(
  function CheckboxControl(props, ref) {
    return (
      <ChoiceControl
        {...props}
        type="checkbox"
        inputRef={ref}
        marks={
          <>
            <Check className="leaf-checkbox__mark leaf-checkbox__mark--check" aria-hidden="true" />
            <Minus className="leaf-checkbox__mark leaf-checkbox__mark--mixed" aria-hidden="true" />
          </>
        }
      />
    );
  },
);
CheckboxControl.displayName = 'CheckboxControl';

export const Checkbox = forwardRef<HTMLInputElement, CheckboxProps>(function Checkbox(
  rawProps: CheckboxProps,
  ref,
) {
  const props = useComponentProps('Checkbox', rawProps);
  return <CheckboxControl {...props} ref={ref} />;
});
Checkbox.displayName = 'Checkbox';
