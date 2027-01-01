import {
  forwardRef,
  type ReactNode,
  type TextareaHTMLAttributes,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useFormField } from '../form/form';
import { ScrollbarControl } from '../scrollbar/scrollbar';
import { classes } from '../shared/classes';
import { useFieldValue, useMergedRef, useMutedFieldFocus } from '../shared/field';
import { animateMotion, useMotionEnabled } from '../shared/motion';
import type { ControlSize, ControlStatus, FieldVariant } from '../shared/types';

export interface TextareaAutoSize {
  minRows?: number;
  maxRows?: number;
}
export interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  size?: ControlSize;
  variant?: FieldVariant;
  status?: ControlStatus;
  resize?: 'none' | 'vertical' | 'both';
  autoSize?: boolean | TextareaAutoSize;
  showCount?: boolean | ((value: string, maxLength?: number) => ReactNode);
}

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export const TextareaControl = forwardRef<HTMLTextAreaElement, TextareaProps>(
  function TextareaControl(
    {
      size = 'md',
      variant,
      status: statusProp,
      resize = 'vertical',
      rows = 3,
      autoSize = false,
      showCount = false,
      value,
      defaultValue,
      onChange,
      className,
      style,
      disabled: disabledProp,
      'aria-invalid': ariaInvalid,
      ...props
    }: TextareaProps,
    ref,
  ) {
    const field = useFormField();
    const id = useId();
    const textarea = useRef<HTMLTextAreaElement>(null);
    const heightAnimation = useRef<Animation | undefined>(undefined);
    const measuredHeight = useRef(false);
    const motionEnabled = useMotionEnabled();
    const merged = useMergedRef(textarea, ref);
    useMutedFieldFocus(textarea, variant);
    const [current, setCurrent] = useFieldValue(
      value === undefined ? undefined : String(value),
      String(defaultValue ?? ''),
      textarea,
      props.form,
    );
    const disabled = disabledProp || field?.disabled;
    const status = statusProp ?? (field?.error ? 'error' : undefined);
    const minRows = typeof autoSize === 'object' ? Math.max(1, autoSize.minRows ?? rows) : rows;
    const maxRows =
      typeof autoSize === 'object' ? Math.max(minRows, autoSize.maxRows ?? Infinity) : Infinity;
    useBrowserLayoutEffect(() => {
      if (!autoSize || !textarea.current) {
        heightAnimation.current?.cancel();
        measuredHeight.current = false;
        return;
      }
      const node = textarea.current;
      const measure = () => {
        const previousHeight =
          Number.parseFloat(getComputedStyle(node).height) || node.offsetHeight;
        heightAnimation.current?.cancel();
        const computed = getComputedStyle(node);
        const lineHeight =
          Number.parseFloat(computed.lineHeight) ||
          (Number.parseFloat(computed.fontSize) || 14) * 1.5;
        const padding =
          (Number.parseFloat(computed.paddingTop) || 0) +
          (Number.parseFloat(computed.paddingBottom) || 0);
        const border =
          (Number.parseFloat(computed.borderTopWidth) || 0) +
          (Number.parseFloat(computed.borderBottomWidth) || 0);
        const addition = computed.boxSizing === 'border-box' ? padding + border : 0;
        node.style.height = 'auto';
        const measured =
          node.scrollHeight + (computed.boxSizing === 'border-box' ? border : -padding);
        const maximum = lineHeight * maxRows + addition;
        const height = Math.min(maximum, Math.max(lineHeight * minRows + addition, measured));
        node.style.height = `${height}px`;
        node.style.overflowY = measured > maximum ? 'auto' : 'hidden';
        if (measuredHeight.current && motionEnabled && Math.abs(previousHeight - height) > 0.5)
          heightAnimation.current = animateMotion(
            node,
            [{ height: `${previousHeight}px` }, { height: `${height}px` }],
            'fast',
          );
        measuredHeight.current = true;
      };
      measure();
      let width = node.clientWidth;
      const observer =
        typeof ResizeObserver === 'undefined'
          ? null
          : new ResizeObserver(() => {
              if (width !== node.clientWidth) {
                width = node.clientWidth;
                measure();
              }
            });
      observer?.observe(node);
      return () => observer?.disconnect();
    }, [autoSize, minRows, maxRows, current, motionEnabled]);
    useEffect(() => () => heightAnimation.current?.cancel(), []);
    const layoutStyle = {
      width: style?.width,
      minWidth: style?.minWidth,
      maxWidth: style?.maxWidth,
      flex: style?.flex,
      flexBasis: style?.flexBasis,
      flexGrow: style?.flexGrow,
      flexShrink: style?.flexShrink,
      alignSelf: style?.alignSelf,
      order: style?.order,
      gridArea: style?.gridArea,
      gridColumn: style?.gridColumn,
      gridRow: style?.gridRow,
    };
    const control = (
      <ScrollbarControl
        externalViewport={textarea}
        viewportRevision={current}
        resizeHandle={!autoSize && resize !== 'none'}
        scrollbarTabIndex={-1}
        className="leaf-textarea-scrollbar"
        style={
          showCount ? (style?.width === undefined ? undefined : { width: '100%' }) : layoutStyle
        }
      >
        <textarea
          {...props}
          id={props.id ?? field?.id ?? id}
          required={props.required ?? field?.required}
          aria-describedby={
            [props['aria-describedby'], field?.descriptionId].filter(Boolean).join(' ') || undefined
          }
          ref={merged}
          disabled={disabled}
          rows={rows}
          value={current}
          onChange={(event) => {
            setCurrent(event.target.value);
            onChange?.(event);
          }}
          className={classes('leaf-textarea', `leaf-textarea--${size}`, className)}
          style={{
            resize: autoSize ? 'none' : resize,
            ...style,
            minWidth: undefined,
            maxWidth: undefined,
            ...(style?.width === undefined ? {} : { width: '100%' }),
          }}
          data-variant={variant}
          data-status={status}
          aria-invalid={status === 'error' ? true : ariaInvalid}
        />
      </ScrollbarControl>
    );
    return showCount ? (
      <div className="leaf-textarea-wrap" style={layoutStyle}>
        {control}
        <span className="leaf-textarea__count">
          {typeof showCount === 'function'
            ? showCount(current, props.maxLength)
            : `${current.length}${props.maxLength === undefined ? '' : ` / ${props.maxLength}`}`}
        </span>
      </div>
    ) : (
      control
    );
  },
);
TextareaControl.displayName = 'TextareaControl';

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaProps>(function Textarea(
  rawProps: TextareaProps,
  ref,
) {
  const props = useComponentProps('Textarea', rawProps);
  return <TextareaControl {...props} ref={ref} />;
});
Textarea.displayName = 'Textarea';
