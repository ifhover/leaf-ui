import { LoaderCircle } from 'lucide-react';
import {
  type AnchorHTMLAttributes,
  type ButtonHTMLAttributes,
  forwardRef,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
  type Ref,
} from 'react';
import { useComponentProps } from '../config-provider/component-defaults';
import { classes } from '../shared/classes';

export type LinkButtonVariant = 'primary' | 'secondary';
export type LinkButtonSize = 'xs' | 'sm' | 'md';
export type LinkButtonUnderline = boolean | 'hover' | 'always' | 'none';

interface LinkButtonBaseProps {
  /** 链接文字配色变体。 @default 'primary' */
  variant?: LinkButtonVariant;
  /** 尺寸等级。 @default 'md' */
  size?: LinkButtonSize;
  /** 下划线触发策略；true 等同 'hover'，false 等同 'none'。 @default 'hover' */
  underline?: LinkButtonUnderline;
  /** 禁用交互。 */
  disabled?: boolean;
  /** 显示加载指示器并阻止点击或跳转。 */
  loading?: boolean;
  /** 以新标签页打开链接并附加安全关系属性（仅传 `href` 时生效）。 */
  external?: boolean;
  /** 前置图标。 */
  icon?: ReactNode;
  children?: ReactNode;
  className?: string;
}

export interface LinkButtonAnchorProps
  extends LinkButtonBaseProps,
    Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof LinkButtonBaseProps | 'href'> {
  /** 跳转地址；传入时渲染原生 `<a>` 元素，否则渲染原生 `<button>` 元素。 */
  href: string;
}

export interface LinkButtonButtonProps
  extends LinkButtonBaseProps,
    Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof LinkButtonBaseProps> {
  href?: undefined;
}

export type LinkButtonProps = LinkButtonAnchorProps | LinkButtonButtonProps;

export interface LinkButtonComponent {
  (props: LinkButtonAnchorProps & { ref?: Ref<HTMLAnchorElement> }): ReactElement | null;
  (props: LinkButtonButtonProps & { ref?: Ref<HTMLButtonElement> }): ReactElement | null;
  displayName?: string;
}

function resolveUnderlineMode(underline: LinkButtonUnderline): 'hover' | 'always' | 'none' {
  if (underline === true || underline === 'hover') return 'hover';
  if (underline === false || underline === 'none') return 'none';
  return underline;
}

/** 独立行内链接按钮原语；内部根据是否传入 `href` 分别渲染 `<a>` 或 `<button>`。 */
const LinkButtonControlImpl = forwardRef<HTMLAnchorElement | HTMLButtonElement, LinkButtonProps>(
  function LinkButtonControl(rawProps: LinkButtonProps, ref) {
    const {
      variant = 'primary',
      size = 'md',
      underline = 'hover',
      disabled = false,
      loading = false,
      external = false,
      icon,
      className,
      children,
      ...rest
    } = rawProps;
    const isDisabled = disabled || loading;
    const underlineMode = resolveUnderlineMode(underline);
    const rootClassName = classes(
      'leaf-link-button',
      `leaf-link-button--${variant}`,
      `leaf-link-button--${size}`,
      `leaf-link-button--underline-${underlineMode}`,
      className,
    );
    const content = (
      <>
        {loading ? <LoaderCircle className="leaf-link-button__spinner" aria-hidden="true" /> : icon}
        {children}
      </>
    );

    if (rest.href !== undefined) {
      const {
        href,
        target,
        rel,
        tabIndex,
        onClick,
        'aria-disabled': ariaDisabled,
        'aria-busy': ariaBusy,
        ...anchorProps
      } = rest as Omit<LinkButtonAnchorProps, keyof LinkButtonBaseProps>;
      return (
        <a
          {...anchorProps}
          ref={ref as Ref<HTMLAnchorElement>}
          href={isDisabled ? undefined : href}
          target={external && target === undefined ? '_blank' : target}
          rel={external && rel === undefined ? 'noopener noreferrer' : rel}
          aria-disabled={isDisabled || ariaDisabled ? true : undefined}
          aria-busy={loading || ariaBusy}
          data-loading={loading ? '' : undefined}
          tabIndex={isDisabled ? -1 : tabIndex}
          className={rootClassName}
          onClick={(event: MouseEvent<HTMLAnchorElement>) => {
            if (isDisabled) event.preventDefault();
            else onClick?.(event);
          }}
        >
          {content}
        </a>
      );
    }

    const {
      href: _href,
      type = 'button',
      onClick,
      'aria-busy': ariaBusy,
      ...buttonProps
    } = rest as Omit<LinkButtonButtonProps, keyof LinkButtonBaseProps>;
    return (
      <button
        {...buttonProps}
        ref={ref as Ref<HTMLButtonElement>}
        type={type}
        disabled={isDisabled}
        aria-busy={loading || ariaBusy}
        data-loading={loading ? '' : undefined}
        className={rootClassName}
        onClick={onClick}
      >
        {content}
      </button>
    );
  },
);

export const LinkButtonControl: LinkButtonComponent = LinkButtonControlImpl as LinkButtonComponent;
LinkButtonControl.displayName = 'LinkButtonControl';

export const LinkButton = forwardRef<HTMLAnchorElement | HTMLButtonElement, LinkButtonProps>(
  function LinkButton(rawProps, ref) {
    const props = useComponentProps('LinkButton', rawProps);
    return <LinkButtonControlImpl {...props} ref={ref} />;
  },
) as LinkButtonComponent;
LinkButton.displayName = 'LinkButton';
