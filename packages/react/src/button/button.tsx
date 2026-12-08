import { LoaderCircle } from 'lucide-react';
import {
  type ButtonHTMLAttributes,
  Fragment,
  forwardRef,
  isValidElement,
  type ReactElement,
  type ReactNode,
  useEffect,
  useLayoutEffect,
  useRef,
} from 'react';
import { useComponentDefaults, useComponentProps } from '../config-provider/component-defaults';
import { useButtonGroup } from '../shared/button-group-context';
import { classes } from '../shared/classes';
import { animateMotion, useMotionEnabled } from '../shared/motion';

export type ButtonVariant = 'solid' | 'outline' | 'ghost' | 'danger';
export type ButtonSize = 'xs' | 'sm' | 'md' | 'icon-xs' | 'icon-sm' | 'icon';
export type ButtonLoadingMode = 'overlay' | 'inline';
type ButtonControlSize = ButtonSize | 'lg' | 'icon-lg';

const useBrowserLayoutEffect = typeof window === 'undefined' ? useEffect : useLayoutEffect;

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual style. @default 'outline' */
  variant?: ButtonVariant;
  /** 按钮尺寸或纯图标正方形尺寸。 @default 'md' (36px) */
  size?: ButtonSize;
  /** @deprecated 改用 `variant="danger"`，传入时统一回退为危险按钮外观。 */
  danger?: boolean;
  /** Displays a spinner and prevents repeated interactions. */
  loading?: boolean;
  /** 加载态布局：`overlay`（默认）居中覆盖展示并保持原宽度不变；`inline` 在行内展示加载图标并允许宽度平滑变化。 @default 'overlay' */
  loadingMode?: ButtonLoadingMode;
  /** Expands the button to the width of its container. */
  fullWidth?: boolean;
}

/** 将控件尺寸映射为对应的正方形纯图标按钮尺寸。 */
export function toIconButtonSize(size?: ButtonSize): 'icon-xs' | 'icon-sm' | 'icon';
export function toIconButtonSize(
  size?: ButtonControlSize,
): 'icon-xs' | 'icon-sm' | 'icon' | 'icon-lg';
export function toIconButtonSize(
  size: ButtonControlSize = 'md',
): 'icon-xs' | 'icon-sm' | 'icon' | 'icon-lg' {
  if (size === 'xs' || size === 'icon-xs') return 'icon-xs';
  if (size === 'sm' || size === 'icon-sm') return 'icon-sm';
  if (size === 'lg' || size === 'icon-lg') return 'icon-lg';
  return 'icon';
}

type ButtonContentNode = string | number | ReactElement;

/** 展平 Fragment 与数组并忽略纯空白文本，用于识别按钮内容首尾是否为非图标文本。 */
function collectButtonContentNodes(
  children: ReactNode,
  result: ButtonContentNode[] = [],
): ButtonContentNode[] {
  if (children === null || children === undefined || typeof children === 'boolean') return result;
  if (typeof children === 'string') {
    if (children.trim() !== '') result.push(children);
    return result;
  }
  if (typeof children === 'number') {
    result.push(children);
    return result;
  }
  if (Array.isArray(children)) {
    for (const child of children) collectButtonContentNodes(child, result);
    return result;
  }
  if (isValidElement<{ children?: ReactNode }>(children)) {
    if (children.type === Fragment) {
      collectButtonContentNodes(children.props.children, result);
    } else {
      result.push(children);
    }
  }
  return result;
}

function resolveTextBoundaries(children: ReactNode) {
  const nodes = collectButtonContentNodes(children);
  if (!nodes.some((node) => isValidElement(node))) {
    return { leadingText: false, trailingText: false };
  }
  const first = nodes[0];
  const last = nodes[nodes.length - 1];
  return {
    leadingText: typeof first === 'string' || typeof first === 'number',
    trailingText: typeof last === 'string' || typeof last === 'number',
  };
}

type ButtonControlVariant = ButtonVariant | 'text';

/** 内部复合组件使用的扩展属性，额外保留透明文字操作变体与 lg 兼容尺寸。 */
export interface ButtonControlProps extends Omit<ButtonProps, 'variant' | 'size'> {
  variant?: ButtonControlVariant;
  size?: ButtonControlSize;
}

/** Internal rendering primitive; its owner resolves defaults and interaction constraints. */
export const ButtonControl = forwardRef<HTMLButtonElement, ButtonControlProps>(
  function ButtonControl(rawProps: ButtonControlProps, ref) {
    const {
      variant = 'outline',
      size = 'md',
      danger = false,
      loading = false,
      loadingMode = 'overlay',
      fullWidth = false,
      disabled = false,
      type = 'button',
      className,
      children,
      onClick,
      'aria-busy': ariaBusy,
      ...props
    } = rawProps;
    // 危险按钮仅保留单一外观，兼容期传入 danger 时统一回退到 variant="danger"。
    const resolvedVariant: ButtonControlVariant = danger ? 'danger' : variant;
    const isIconSize =
      size === 'icon' || size === 'icon-xs' || size === 'icon-sm' || size === 'icon-lg';
    const resolvedLoadingMode: ButtonLoadingMode = isIconSize ? 'overlay' : loadingMode;
    const isInlineTransition = !isIconSize && !fullWidth && resolvedLoadingMode === 'inline';
    const enabled = useMotionEnabled();
    const buttonRef = useRef<HTMLButtonElement | null>(null);
    const widthAnimation = useRef<Animation | undefined>(undefined);
    const lastWidth = useRef(0);
    const lastLoading = useRef(loading);
    const setButtonRef = (node: HTMLButtonElement | null) => {
      buttonRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    };

    useBrowserLayoutEffect(() => {
      const node = buttonRef.current;
      const loadingChanged = lastLoading.current !== loading;
      lastLoading.current = loading;
      if (!node || !isInlineTransition) {
        widthAnimation.current?.cancel();
        widthAnimation.current = undefined;
        lastWidth.current = node ? node.getBoundingClientRect().width : 0;
        return;
      }
      const liveWidth =
        widthAnimation.current?.playState === 'running'
          ? node.getBoundingClientRect().width
          : lastWidth.current;
      widthAnimation.current?.cancel();
      widthAnimation.current = undefined;
      const nextWidth = node.getBoundingClientRect().width;
      lastWidth.current = nextWidth;
      if (
        !enabled ||
        !loadingChanged ||
        !liveWidth ||
        !nextWidth ||
        Math.abs(nextWidth - liveWidth) < 0.5
      )
        return;
      widthAnimation.current = animateMotion(
        node,
        [
          { width: `${liveWidth}px`, overflow: 'clip' },
          { width: `${nextWidth}px`, overflow: 'clip' },
        ],
        { durationMultiplier: 1.15 },
      );
    }, [loading, isInlineTransition, enabled, children, size]);

    useBrowserLayoutEffect(
      () => () => {
        widthAnimation.current?.cancel();
      },
      [],
    );

    const { leadingText, trailingText } = !isIconSize
      ? resolveTextBoundaries(children)
      : { leadingText: false, trailingText: false };

    return (
      <button
        {...props}
        ref={setButtonRef}
        type={type}
        className={classes(
          'leaf-button',
          `leaf-button--${resolvedVariant}`,
          `leaf-button--${size}`,
          fullWidth && 'leaf-button--full-width',
          className,
        )}
        disabled={disabled || loading}
        aria-busy={loading || ariaBusy}
        data-loading={loading ? '' : undefined}
        data-loading-mode={loading ? resolvedLoadingMode : undefined}
        data-leading-text={leadingText ? '' : undefined}
        data-trailing-text={trailingText ? '' : undefined}
        onClick={onClick}
      >
        {loading && resolvedLoadingMode === 'inline' && (
          <LoaderCircle
            className="leaf-button__spinner"
            data-icon="inline-start"
            aria-hidden="true"
          />
        )}
        <span className="leaf-button__content">{children}</span>
        {loading && resolvedLoadingMode === 'overlay' && (
          <span className="leaf-button__spinner-overlay" aria-hidden="true">
            <LoaderCircle className="leaf-button__spinner" aria-hidden="true" />
          </span>
        )}
      </button>
    );
  },
);
ButtonControl.displayName = 'ButtonControl';

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(rawProps, ref) {
  const group = useButtonGroup();
  const buttonDefaults = useComponentDefaults('Button');
  const configProps = useComponentProps('Button', rawProps);
  // 组内 size="icon" 自动匹配分组（或区域默认）的常规控件尺寸，确保与相邻按钮等高对齐。
  const resolvedSize =
    group && rawProps.size === 'icon'
      ? toIconButtonSize(group.size ?? buttonDefaults?.size)
      : (rawProps.size ?? group?.size ?? configProps.size);
  const resolvedVariant = rawProps.variant ?? group?.variant ?? configProps.variant;
  const resolvedDanger =
    rawProps.danger ?? (rawProps.variant || group?.variant ? false : configProps.danger);
  const resolvedDisabled = group?.disabled
    ? true
    : (rawProps.disabled ?? group?.disabled ?? configProps.disabled);
  const props: ButtonProps = {
    ...configProps,
    ...(resolvedSize !== undefined ? { size: resolvedSize } : undefined),
    ...(resolvedVariant !== undefined ? { variant: resolvedVariant } : undefined),
    ...(resolvedDanger !== undefined ? { danger: resolvedDanger } : undefined),
    ...(resolvedDisabled !== undefined ? { disabled: resolvedDisabled } : undefined),
  };
  return <ButtonControl {...props} ref={ref} />;
});
Button.displayName = 'Button';
