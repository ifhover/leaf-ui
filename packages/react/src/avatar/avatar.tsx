import { UserRound } from 'lucide-react';
import {
  type CSSProperties,
  type HTMLAttributes,
  type ImgHTMLAttributes,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { useLeafConfig } from '../config-provider/context';
import { classes } from '../shared/classes';
import type { ControlSize } from '../shared/types';
import { readFrameColor } from './frame-color';

export interface AvatarProps extends HTMLAttributes<HTMLSpanElement> {
  src?: string;
  srcSet?: string;
  imageProps?: Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'srcSet' | 'alt' | 'onError'>;
  alt?: string;
  size?: ControlSize | number;
  shape?: 'circle' | 'square';
  /** Overrides the shape radius. Numeric values are pixels. */
  radius?: CSSProperties['borderRadius'];
  /** Visual status in the bottom right. Include meaningful status in the accessible name. */
  badge?: ReactNode;
  icon?: ReactNode;
  onError?: () => void;
}

export interface AvatarControlProps extends AvatarProps {
  'data-avatar-tone'?: number;
  'data-avatar-framed'?: '';
}

export function AvatarControl({
  src,
  srcSet,
  imageProps,
  alt,
  size = 'md',
  shape = 'circle',
  radius,
  badge,
  icon,
  onError,
  children,
  className,
  style,
  ...props
}: AvatarControlProps) {
  const { messages } = useLeafConfig();
  const image = useRef<HTMLImageElement>(null);
  const [result, setResult] = useState<{
    source: string;
    status: 'loaded' | 'error';
    color?: string;
  }>();
  const framed = props['data-avatar-framed'] != null;
  const source = `${src ?? ''}|${srcSet ?? ''}`;
  if (result && result.source !== source) setResult(undefined);
  const imageVisible = Boolean(src || srcSet) && result?.status !== 'error';
  const ready = imageVisible && result?.status === 'loaded';
  const hasBadge = badge != null && typeof badge !== 'boolean';
  const markLoaded = useCallback(
    (element: HTMLImageElement) => {
      setResult({ source, status: 'loaded', color: framed ? readFrameColor(element) : undefined });
    },
    [framed, source],
  );
  useEffect(() => {
    const element = image.current;
    if (imageVisible && element?.complete && element.naturalWidth > 0) markLoaded(element);
  }, [imageVisible, markLoaded]);
  return (
    <span
      {...props}
      role="img"
      aria-label={
        alt ??
        props['aria-label'] ??
        (typeof children === 'string' ? children : messages.avatar.label)
      }
      className={classes(
        'leaf-avatar',
        `leaf-avatar--${shape}`,
        typeof size === 'string' && `leaf-avatar--${size}`,
        className,
      )}
      data-loaded={ready ? '' : undefined}
      data-badged={hasBadge ? '' : undefined}
      data-text-fallback={
        !imageVisible && (typeof children === 'string' || typeof children === 'number')
          ? ''
          : undefined
      }
      style={{
        ...(typeof size === 'number'
          ? {
              width: Math.max(1, size),
              height: Math.max(1, size),
              fontSize: Math.max(12, size * 0.4),
            }
          : {}),
        borderRadius: radius,
        ...(framed && ready && result.color ? { '--leaf-avatar-image-color': result.color } : {}),
        ...style,
      }}
    >
      <span className="leaf-avatar__frame">
        <span className="leaf-avatar__fallback" aria-hidden="true">
          {children ?? icon ?? <UserRound />}
        </span>
        {imageVisible && (
          <img
            {...imageProps}
            key={source}
            ref={image}
            src={src}
            srcSet={srcSet}
            alt=""
            onLoad={(event) => {
              markLoaded(event.currentTarget);
              imageProps?.onLoad?.(event);
            }}
            onError={() => {
              setResult({ source, status: 'error' });
              onError?.();
            }}
          />
        )}
      </span>
      {hasBadge && (
        <span className="leaf-avatar__badge" aria-hidden="true">
          {badge}
        </span>
      )}
    </span>
  );
}

export function Avatar(rawProps: AvatarProps) {
  const props = useComponentProps('Avatar', rawProps);
  return <AvatarControl {...props} />;
}
