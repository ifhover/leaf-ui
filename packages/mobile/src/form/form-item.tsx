import { ChevronRight } from 'lucide-react';
import { type CSSProperties, type MouseEvent, useId, useMemo } from 'react';
import { FormItemContext, useFormContext } from './form-context';
import type { FormItemProps } from './form-types';

/**
 * 表单单行条目。
 * 支持水平/垂直布局、必填标识、校验提示、点击选择联动以及内置 Input 无边框上下文联动。
 */
export function FormItem({
  label,
  required = false,
  layout,
  labelWidth,
  align,
  center = false,
  clickable,
  arrow,
  placeholder,
  extra,
  error,
  help,
  disabled,
  readOnly,
  htmlFor,
  onClick,
  className,
  style,
  children,
}: FormItemProps) {
  const formContext = useFormContext();
  const generatedId = useId();

  const resolvedLayout = layout ?? formContext.layout;
  const resolvedLabelWidth = labelWidth ?? formContext.labelWidth;
  const resolvedAlign = align ?? (resolvedLayout === 'vertical' ? 'left' : formContext.align);
  const resolvedDisabled = disabled ?? formContext.disabled;
  const resolvedReadOnly = readOnly ?? formContext.readOnly;
  const isClickable = Boolean(clickable ?? onClick);
  const showArrow = arrow ?? isClickable;
  const hasError = Boolean(error);
  const resolvedInputId = htmlFor ?? (isClickable ? undefined : generatedId);

  const itemContextValue = useMemo(
    () => ({
      inFormItem: true,
      clickable: isClickable,
      align: resolvedAlign,
      error: hasError,
      disabled: resolvedDisabled,
      readOnly: resolvedReadOnly,
      inputId: resolvedInputId,
    }),
    [isClickable, resolvedAlign, hasError, resolvedDisabled, resolvedReadOnly, resolvedInputId],
  );

  const handleClickableRowClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (resolvedDisabled) return;
    // 拦截经由 React Portal 冒泡回来的内部弹层（如 ActionSheet / Popup）点击事件
    if (event.target instanceof Node && !event.currentTarget.contains(event.target)) {
      return;
    }
    onClick?.();
  };

  const hasContent = children !== undefined && children !== null && children !== '';

  const labelStyle: CSSProperties | undefined =
    resolvedLayout === 'horizontal' && resolvedLabelWidth !== 'auto'
      ? {
          width:
            typeof resolvedLabelWidth === 'number' ? `${resolvedLabelWidth}px` : resolvedLabelWidth,
        }
      : undefined;

  const classes = [
    'leaf-m-form-item',
    isClickable ? 'leaf-m-form-item--clickable' : '',
    resolvedDisabled ? 'leaf-m-form-item--disabled' : '',
    hasError ? 'leaf-m-form-item--error' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const innerContent = (
    <>
      {label !== undefined ? (
        isClickable ? (
          <span className="leaf-m-form-item__label" style={labelStyle}>
            {required && formContext.requiredMark ? (
              <span className="leaf-m-form-item__required" aria-hidden="true">
                *
              </span>
            ) : null}
            <span>{label}</span>
          </span>
        ) : (
          <label htmlFor={resolvedInputId} className="leaf-m-form-item__label" style={labelStyle}>
            {required && formContext.requiredMark ? (
              <span className="leaf-m-form-item__required" aria-hidden="true">
                *
              </span>
            ) : null}
            <span>{label}</span>
          </label>
        )
      ) : null}

      <div className="leaf-m-form-item__main" data-align={resolvedAlign}>
        <div className="leaf-m-form-item__control-row">
          <div className="leaf-m-form-item__control">
            {hasContent ? (
              children
            ) : placeholder !== undefined ? (
              <span className="leaf-m-form-item__placeholder">{placeholder}</span>
            ) : null}
          </div>

          {extra !== undefined ? <div className="leaf-m-form-item__extra">{extra}</div> : null}

          {showArrow ? (
            <ChevronRight className="leaf-m-form-item__arrow" size={16} aria-hidden="true" />
          ) : null}
        </div>

        {error ? (
          <div className="leaf-m-form-item__message leaf-m-form-item__message--error" role="alert">
            {error}
          </div>
        ) : help ? (
          <div className="leaf-m-form-item__message leaf-m-form-item__message--help">{help}</div>
        ) : null}
      </div>
    </>
  );

  return (
    <FormItemContext.Provider value={itemContextValue}>
      {isClickable ? (
        <button
          type="button"
          className={classes}
          data-layout={resolvedLayout}
          data-align={resolvedAlign}
          data-center={center ? 'true' : undefined}
          disabled={resolvedDisabled}
          style={style}
          onClick={handleClickableRowClick}
        >
          {innerContent}
        </button>
      ) : (
        <div
          className={classes}
          data-layout={resolvedLayout}
          data-align={resolvedAlign}
          data-center={center ? 'true' : undefined}
          style={style}
        >
          {innerContent}
        </div>
      )}
    </FormItemContext.Provider>
  );
}
