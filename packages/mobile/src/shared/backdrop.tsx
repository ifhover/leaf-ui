import type { CSSProperties } from 'react';
import type { PresenceState } from './presence';

export type BackdropDirection = 'bottom' | 'top' | 'left' | 'right' | 'center';
export type BackdropVariant = 'gradient' | 'uniform' | 'none';

export interface BackdropProps {
  /** 渐进高斯模糊的方向，通常与浮层弹出方向保持一致 */
  direction?: BackdropDirection;
  /** 遮罩模糊变体：gradient 为渐进高斯模糊，uniform 为均匀模糊，none 为纯半透明 */
  variant?: BackdropVariant;
  /** 浮层生命周期状态 */
  state: PresenceState;
  /** 是否限制在父级容器内部 */
  contained?: boolean;
  /** 拖拽关闭时的透明/模糊联动进度（0-1） */
  progress?: number;
  onClick?: () => void;
  className?: string;
  style?: CSSProperties;
}

/**
 * 移动端渐进式高斯模糊渐变遮罩。
 * 通过多层叠加的 backdrop-filter 与 CSS mask-image 实现从清晰到重度模糊的自然景深过渡。
 */
export function Backdrop({
  direction = 'bottom',
  variant = 'gradient',
  state,
  contained = false,
  progress,
  onClick,
  className,
  style,
}: BackdropProps) {
  const mergedStyle: CSSProperties | undefined =
    progress !== undefined
      ? ({ ...style, '--leaf-m-backdrop-progress': String(progress) } as CSSProperties)
      : style;

  const classes = ['leaf-m-backdrop', className].filter(Boolean).join(' ');

  return (
    <div
      className={classes}
      style={mergedStyle}
      data-direction={direction}
      data-variant={variant}
      data-state={state}
      data-dragging={progress !== undefined ? 'true' : undefined}
      data-contained={contained ? 'true' : undefined}
      onClick={onClick}
      aria-hidden="true"
    >
      {variant === 'gradient' ? (
        <>
          <div className="leaf-m-backdrop__blur" data-tier="soft" />
          <div className="leaf-m-backdrop__blur" data-tier="mid" />
          <div className="leaf-m-backdrop__blur" data-tier="strong" />
        </>
      ) : null}
      {variant === 'uniform' ? <div className="leaf-m-backdrop__blur" data-tier="uniform" /> : null}
      <div className="leaf-m-backdrop__tint" />
    </div>
  );
}
