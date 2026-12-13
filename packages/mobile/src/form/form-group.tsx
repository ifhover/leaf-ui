import { useFormContext } from './form-context';
import type { FormGroupProps } from './form-types';

/**
 * iOS 设置页风格的分组圆角卡片。
 * 内部 FormItem 之间自动通过底部细线分隔，最后一项隐藏分隔线。
 */
export function FormGroup({
  title,
  footer,
  surface,
  inset,
  bordered,
  className,
  style,
  children,
}: FormGroupProps) {
  const formContext = useFormContext();
  const resolvedSurface = surface ?? formContext.surface;
  const resolvedInset = inset ?? formContext.inset;
  const resolvedBordered = bordered ?? formContext.bordered;

  const classes = ['leaf-m-form-group', className ?? ''].filter(Boolean).join(' ');

  return (
    <section
      className={classes}
      data-surface={resolvedSurface}
      data-inset={resolvedInset}
      data-bordered={resolvedBordered ? 'true' : undefined}
      style={style}
    >
      {title !== undefined ? <div className="leaf-m-form-group__title">{title}</div> : null}
      <div className="leaf-m-form-group__card">{children}</div>
      {footer !== undefined ? <div className="leaf-m-form-group__footer">{footer}</div> : null}
    </section>
  );
}
