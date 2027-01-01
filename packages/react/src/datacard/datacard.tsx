import { forwardRef, type HTMLAttributes, type ReactNode } from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { classes } from '../shared/classes';

export interface DataCardProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
  title: ReactNode;
  value: ReactNode;
  /** Supporting text or an indicator below the metric value. */
  valueDescription?: ReactNode;
  icon?: ReactNode;
  /** Solid background color behind the icon. @default 'primary' */
  iconColor?: 'primary' | 'success' | 'warning' | 'danger' | 'info';
  description?: ReactNode;
  extra?: ReactNode;
  /** Signed percentage, e.g. 12.5 displays as +12.5%. Takes precedence over chart. */
  change?: number;
  /** A caller-rendered visualization beside the value. */
  chart?: ReactNode;
}

export const DataCard = forwardRef<HTMLDivElement, DataCardProps>(function DataCard(rawProps, ref) {
  const {
    title,
    value,
    valueDescription,
    icon,
    iconColor = 'primary',
    description,
    extra,
    change,
    chart,
    className,
    ...props
  } = useComponentProps('DataCard', rawProps);
  let detail: ReactNode;
  if (change != null && Number.isFinite(change)) {
    const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
    detail = (
      <bdi className="leaf-data-card__change" data-direction={direction}>
        {change > 0 ? '+' : ''}
        {change}%
      </bdi>
    );
  } else if (chart != null && chart !== false) {
    detail = <div className="leaf-data-card__chart">{chart}</div>;
  }

  return (
    <div {...props} ref={ref} className={classes('leaf-data-card', className)}>
      <dl className="leaf-data-card__metric">
        <dt className="leaf-data-card__header">
          {icon != null && icon !== false && (
            <span className="leaf-data-card__icon" data-color={iconColor} aria-hidden="true">
              {icon}
            </span>
          )}
          <div className="leaf-data-card__heading">
            <div className="leaf-data-card__title">{title}</div>
            {description != null && description !== false && (
              <div className="leaf-data-card__description">{description}</div>
            )}
          </div>
          {extra != null && extra !== false && <div className="leaf-data-card__extra">{extra}</div>}
        </dt>
        <dd className="leaf-data-card__body">
          <div className="leaf-data-card__reading">
            <div className="leaf-data-card__value">{value}</div>
            {valueDescription != null && valueDescription !== false && (
              <div className="leaf-data-card__value-description">{valueDescription}</div>
            )}
          </div>
          {detail}
        </dd>
      </dl>
    </div>
  );
});
