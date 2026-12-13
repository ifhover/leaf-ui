import { Check, Minus, TriangleAlert, X } from 'lucide-react';
import type { StepStatus, StepsProps } from './steps-types';

function renderDefaultStepIcon(state: StepStatus, index: number) {
  switch (state) {
    case 'finish':
      return <Check size={13} strokeWidth={2.5} aria-hidden="true" />;
    case 'error':
      return <X size={13} strokeWidth={2.4} aria-hidden="true" />;
    case 'warning':
      return <TriangleAlert size={13} strokeWidth={2.2} aria-hidden="true" />;
    case 'skipped':
      return <Minus size={13} strokeWidth={2.4} aria-hidden="true" />;
    default:
      return index + 1;
  }
}

/**
 * 移动端轻量化进度步骤条（Steps）。
 * 默认采用紧凑横向居中节点布局，支持 wait / process / finish / warning / error / skipped 六种语义状态，
 * 并自动消费 --leaf-m-* 主题色变量。
 */
export function Steps({
  items,
  current = 0,
  status = 'process',
  direction = 'horizontal',
  onChange,
  className,
  style,
}: StepsProps) {
  const classes = ['leaf-m-steps', `leaf-m-steps--${direction}`, className ?? '']
    .filter(Boolean)
    .join(' ');

  return (
    <ol className={classes} data-direction={direction} style={style}>
      {items.map((item, index) => {
        const state: StepStatus =
          item.status ?? (index < current ? 'finish' : index === current ? status : 'wait');

        const content = (
          <>
            <span className="leaf-m-steps__icon" aria-hidden="true">
              {item.icon !== undefined ? item.icon : renderDefaultStepIcon(state, index)}
            </span>
            <span className="leaf-m-steps__copy">
              <span className="leaf-m-steps__title">{item.title}</span>
              {item.description !== undefined && item.description !== null ? (
                <span className="leaf-m-steps__description">{item.description}</span>
              ) : null}
            </span>
          </>
        );

        return (
          <li
            key={item.key ?? index}
            className="leaf-m-steps__item"
            data-status={state}
            aria-current={index === current ? 'step' : undefined}
          >
            {onChange ? (
              <button
                type="button"
                className="leaf-m-steps__content"
                disabled={item.disabled}
                onClick={() => onChange(index)}
              >
                {content}
              </button>
            ) : (
              <div className="leaf-m-steps__content">{content}</div>
            )}
          </li>
        );
      })}
    </ol>
  );
}
