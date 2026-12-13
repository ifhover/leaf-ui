import type { CSSProperties } from 'react';
import type { SkeletonParagraphProps, SkeletonProps } from './skeleton-types';

/**
 * 移动端段落骨架占位条。
 */
export function SkeletonParagraph({
  rows = 3,
  animated = true,
  lineHeight,
  className,
  style,
}: SkeletonParagraphProps) {
  const safeRows = Math.max(1, Math.floor(rows));
  const resolvedHeight = typeof lineHeight === 'number' ? `${lineHeight}px` : lineHeight;
  const lineStyle: CSSProperties | undefined = resolvedHeight
    ? { height: resolvedHeight }
    : undefined;

  const classes = [
    'leaf-m-skeleton-paragraph',
    animated ? 'leaf-m-skeleton--animated' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} style={style} aria-hidden="true">
      {Array.from({ length: safeRows }).map((_, index) => {
        const isLast = safeRows > 1 && index === safeRows - 1;
        return (
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: skeleton rows are static positional placeholders
            key={index}
            className="leaf-m-skeleton__line"
            data-last={isLast ? 'true' : undefined}
            style={lineStyle}
          />
        );
      })}
    </div>
  );
}

/**
 * 移动端通用骨架屏组件（Skeleton）。
 * 遵循表面灰色阶与减少动态效果偏好，支持头像、标题、多行段落及 loading={false} 平滑切换真实内容。
 */
export function Skeleton({
  animated = true,
  loading = true,
  rows = 3,
  title = true,
  avatar = false,
  round = true,
  children,
  className,
  style,
}: SkeletonProps) {
  if (!loading) {
    return <>{children}</>;
  }

  const classes = [
    'leaf-m-skeleton',
    animated ? 'leaf-m-skeleton--animated' : '',
    round ? 'leaf-m-skeleton--round' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} role="status" aria-busy="true" aria-label="内容加载中" style={style}>
      {avatar ? <div className="leaf-m-skeleton__avatar" aria-hidden="true" /> : null}
      <div className="leaf-m-skeleton__content">
        {title ? <div className="leaf-m-skeleton__title" aria-hidden="true" /> : null}
        {rows > 0 ? <SkeletonParagraph rows={rows} animated={animated} /> : null}
      </div>
    </div>
  );
}
