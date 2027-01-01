import { Check, LoaderCircle, Minus } from 'lucide-react';
import {
  type CSSProperties,
  type HTMLAttributes,
  type ReactNode,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { classes } from '../shared/classes';
import { animateMotion, useMotionEnabled } from '../shared/motion';
import type { ControlSize } from '../shared/types';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export type StepStatus = 'wait' | 'process' | 'finish' | 'error' | 'skipped';

export interface StepItem {
  key?: string;
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  status?: StepStatus;
}
export interface StepsProps extends Omit<HTMLAttributes<HTMLOListElement>, 'onChange'> {
  items: readonly StepItem[];
  current?: number;
  status?: 'process' | 'finish' | 'error';
  direction?: 'horizontal' | 'vertical';
  labelPlacement?: 'horizontal' | 'vertical';
  size?: ControlSize;
  loading?: boolean;
  percent?: number;
}

export function Steps(rawProps: StepsProps) {
  const {
    items,
    current = 0,
    status = 'process',
    direction = 'horizontal',
    labelPlacement = 'horizontal',
    size = 'md',
    loading = false,
    percent,
    className,
    ...props
  } = useComponentProps('Steps', rawProps);
  const vertical = direction === 'vertical';
  const currentTitleId = useId();
  const root = useRef<HTMLOListElement>(null);
  const motion = useMotionEnabled();
  const states = items.map(
    (item, index) =>
      item.status ?? (index < current ? 'finish' : index === current ? status : 'wait'),
  );
  const previous = useRef(states);
  const animations = useRef<Animation[]>([]);
  const signature = states.join(',');
  useBrowserLayoutEffect(() => {
    for (const animation of animations.current) animation.cancel();
    animations.current = [];
    if (motion)
      for (const [index, state] of states.entries()) {
        if (previous.current[index] === state || previous.current[index] === undefined) continue;
        const indicator = root.current?.querySelector<HTMLElement>(
          `[data-step-index="${index}"] :is(.leaf-steps__icon, .leaf-steps__title)`,
        );
        if (indicator) {
          const animation = animateMotion(indicator, [{ opacity: 0.45 }, { opacity: 1 }]);
          if (animation) animations.current.push(animation);
        }
      }
    previous.current = states;
  }, [signature, motion]);
  useEffect(
    () => () => {
      for (const animation of animations.current) animation.cancel();
    },
    [],
  );
  return (
    <ol
      {...props}
      ref={root}
      className={classes(
        'leaf-steps',
        `leaf-steps--${direction}`,
        `leaf-steps--${size}`,
        !vertical && labelPlacement === 'vertical' && 'leaf-steps--label-vertical',
        className,
      )}
    >
      {items.map((item, index) => {
        const state = states[index] ?? 'wait';
        const isCurrent = index === current;
        const skipped = state === 'skipped';
        const progress =
          isCurrent && !skipped && percent !== undefined
            ? Math.max(0, Math.min(100, Number.isFinite(percent) ? percent : 0))
            : undefined;
        let marker = item.icon;
        if (marker == null) {
          if (isCurrent && loading && state === 'process') {
            marker = <LoaderCircle className="leaf-steps__spinner" />;
          } else if (vertical) {
            marker = index + 1;
          } else if (skipped) {
            marker = <Minus />;
          }
        }
        return (
          <li
            key={item.key ?? index}
            className="leaf-steps__item"
            data-status={state}
            data-step-index={index}
            aria-current={isCurrent ? 'step' : undefined}
            aria-busy={(isCurrent && loading) || undefined}
          >
            <div className="leaf-steps__content">
              {marker != null && (
                <span className="leaf-steps__icon" aria-hidden="true">
                  {marker}
                  {vertical && state === 'finish' && (
                    <span className="leaf-steps__check">
                      <Check strokeWidth={3} />
                    </span>
                  )}
                </span>
              )}
              <span className="leaf-steps__copy">
                <span className="leaf-steps__title" id={isCurrent ? currentTitleId : undefined}>
                  {item.title}
                </span>
                {!skipped && item.description != null && (
                  <span className="leaf-steps__description">{item.description}</span>
                )}
              </span>
            </div>
            {!vertical && progress === undefined && <span className="leaf-steps__track" />}
            {progress !== undefined && (
              <span
                className="leaf-steps__track"
                role="progressbar"
                aria-labelledby={currentTitleId}
                aria-valuenow={progress}
              >
                <span
                  className="leaf-steps__progress"
                  style={{ '--leaf-steps-percent': `${progress}%` } as CSSProperties}
                />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}
