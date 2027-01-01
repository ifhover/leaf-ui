import {
  Children,
  cloneElement,
  type HTMLAttributes,
  isValidElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { PopoverControl as Popover } from '../popover/popover';
import { classes } from '../shared/classes';
import { useListMotion } from '../shared/motion';
import { useFormattedText } from '../shared/use-formatted-text';
import { useText } from '../shared/use-text';
import { AvatarControl as Avatar, type AvatarControlProps, type AvatarProps } from './avatar';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

function AvatarOverflow({ children }: { children: ReactNode }) {
  const content = useRef<HTMLDivElement>(null);

  useBrowserLayoutEffect(() => {
    const list = content.current;
    if (!list) return;
    const members = list.querySelectorAll<HTMLElement>(':scope > *');
    const fitRows = () => {
      // Let the popover constrain wrapping first, then trim the unused end of the widest row.
      list.style.width = '';
      let start = list.offsetWidth;
      let end = 0;
      for (const member of members) {
        start = Math.min(start, member.offsetLeft);
        end = Math.max(end, member.offsetLeft + member.offsetWidth);
      }
      if (end > start && end - start < list.offsetWidth) list.style.width = `${end - start}px`;
    };
    fitRows();
    if (typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(fitRows);
    observer.observe(list.ownerDocument.documentElement);
    for (const member of members) observer.observe(member);
    return () => observer.disconnect();
  }, [children]);

  return (
    <div ref={content} className="leaf-avatar-group__overflow">
      {children}
    </div>
  );
}

export interface AvatarGroupProps extends HTMLAttributes<HTMLDivElement> {
  /** Alternate the tilt of image-colored frames. */
  variant?: 'default' | 'tilted';
  maxCount?: number;
  size?: AvatarProps['size'];
  shape?: AvatarProps['shape'];
  radius?: AvatarProps['radius'];
  maxContent?: (hiddenCount: number) => ReactNode;
}
export function AvatarGroup(rawProps: AvatarGroupProps) {
  const {
    variant = 'default',
    maxCount = Infinity,
    size,
    shape,
    radius,
    maxContent,
    className,
    children,
    ...props
  } = useComponentProps('AvatarGroup', rawProps);
  const t = useText();
  const format = useFormattedText();
  const root = useRef<HTMLDivElement>(null);
  const tilted = variant === 'tilted';
  const memberShape = shape ?? (tilted ? 'square' : undefined);
  const items = Children.toArray(children).map((child, index) =>
    isValidElement<AvatarControlProps>(child)
      ? cloneElement(child, {
          size: child.props.size ?? size,
          shape: child.props.shape ?? memberShape,
          radius: child.props.radius ?? radius,
          'data-avatar-framed': tilted ? '' : undefined,
          'data-avatar-tone': index % 5,
        })
      : child,
  );
  const visible = items.slice(0, Math.max(0, maxCount));
  const hidden = items.slice(visible.length);
  useListMotion(
    root,
    JSON.stringify(visible.map((child, index) => (isValidElement(child) ? child.key : index))),
    ':scope > .leaf-avatar, :scope > .leaf-avatar-group__more',
  );
  return (
    <div
      {...props}
      ref={root}
      className={classes('leaf-avatar-group', tilted && 'leaf-avatar-group--tilted', className)}
    >
      {visible}
      {hidden.length > 0 && (
        <Popover trigger="hover" content={<AvatarOverflow>{hidden}</AvatarOverflow>}>
          <button
            type="button"
            className="leaf-avatar-group__more"
            aria-label={format('avatar.showMore', { count: hidden.length })}
          >
            <Avatar
              size={size}
              shape={memberShape}
              radius={radius}
              data-avatar-framed={tilted ? '' : undefined}
              alt={t('avatar.moreMembers')}
            >
              {maxContent?.(hidden.length) ?? `+${hidden.length}`}
            </Avatar>
          </button>
        </Popover>
      )}
    </div>
  );
}
