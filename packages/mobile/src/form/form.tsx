import { useMemo } from 'react';
import { FormContext } from './form-context';
import type { FormProps } from './form-types';

/**
 * 移动端表单容器。
 * 统一向内层 FormGroup 与 FormItem 下发卡片表面风格、圆角形态、标签宽度与对齐配置。
 */
export function Form({
  surface = 'white',
  layout = 'horizontal',
  labelWidth = 'auto',
  align = 'right',
  inset = true,
  bordered = false,
  disabled = false,
  readOnly = false,
  requiredMark = true,
  footer,
  onSubmit,
  className,
  style,
  children,
  ...restProps
}: FormProps) {
  const contextValue = useMemo(
    () => ({
      surface,
      layout,
      labelWidth,
      align,
      inset,
      bordered,
      disabled,
      readOnly,
      requiredMark,
    }),
    [surface, layout, labelWidth, align, inset, bordered, disabled, readOnly, requiredMark],
  );

  const classes = ['leaf-m-form', className ?? ''].filter(Boolean).join(' ');

  return (
    <FormContext.Provider value={contextValue}>
      <form
        {...restProps}
        className={classes}
        data-surface={surface}
        style={style}
        onSubmit={onSubmit}
      >
        <div className="leaf-m-form__body">{children}</div>
        {footer !== undefined ? <div className="leaf-m-form__footer">{footer}</div> : null}
      </form>
    </FormContext.Provider>
  );
}
