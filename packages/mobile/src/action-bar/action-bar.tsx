import type { ActionBarProps } from './action-bar-types';

/**
 * 移动端底部操作栏（ActionBar）。
 * 支持左侧附加摘要/价格区搭配右侧主操作，或全宽等比/权重多按钮排列，内置安全区与吸底占位。
 */
export function ActionBar({
  extra,
  children,
  layout = 'equal',
  bordered = false,
  safeArea = true,
  fixed = false,
  placeholder = false,
  className,
  style,
}: ActionBarProps) {
  const hasExtra = extra !== undefined && extra !== null && extra !== false;
  const resolvedLayout = hasExtra ? 'auto' : layout;

  const rootClasses = [
    'leaf-m-action-bar',
    bordered ? 'leaf-m-action-bar--bordered' : '',
    safeArea ? 'leaf-m-action-bar--safe-area' : '',
    fixed ? 'leaf-m-action-bar--fixed' : '',
    hasExtra ? 'leaf-m-action-bar--with-extra' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <div
      className={rootClasses}
      style={style}
      data-layout={resolvedLayout}
      data-bordered={bordered ? 'true' : undefined}
      data-safe-area={safeArea ? 'true' : undefined}
      data-fixed={fixed ? 'true' : undefined}
    >
      {hasExtra ? <div className="leaf-m-action-bar__extra">{extra}</div> : null}
      <div className="leaf-m-action-bar__actions" data-layout={resolvedLayout}>
        {children}
      </div>
    </div>
  );

  if (fixed && placeholder) {
    return (
      <div
        className="leaf-m-action-bar__placeholder"
        data-safe-area={safeArea ? 'true' : undefined}
      >
        {content}
      </div>
    );
  }

  return content;
}
