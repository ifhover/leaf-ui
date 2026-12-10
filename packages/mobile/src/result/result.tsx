import { AlertTriangle, Check, Inbox, Info, X } from 'lucide-react';
import type { ReactNode } from 'react';
import type { ResultProps, ResultStatus } from './result-types';

const DEFAULT_TITLES: Record<ResultStatus, string> = {
  success: '操作成功',
  error: '操作失败',
  empty: '暂无数据',
  warning: '注意提示',
  info: '提示信息',
};

const STATUS_ICONS = {
  success: Check,
  error: X,
  empty: Inbox,
  warning: AlertTriangle,
  info: Info,
} as const;

/**
 * 移动端结果状态展示组件（Result）。
 * 用于展示操作成功、失败、警告、信息提示及列表/选择器空数据等反馈状态。
 */
export function Result({
  status = 'empty',
  title,
  description,
  icon,
  compact = false,
  extra,
  children,
  className,
  style,
}: ResultProps) {
  const IconComp = STATUS_ICONS[status];
  const resolvedTitle: ReactNode = title !== undefined ? title : DEFAULT_TITLES[status];
  const resolvedIcon =
    icon === null ? null : icon !== undefined ? (
      icon
    ) : (
      <IconComp size={compact ? 22 : 28} strokeWidth={2} aria-hidden="true" />
    );

  const classes = [
    'leaf-m-result',
    `leaf-m-result--${status}`,
    compact ? 'leaf-m-result--compact' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={classes}
      style={style}
      data-status={status}
      data-compact={compact ? 'true' : undefined}
    >
      {resolvedIcon !== null ? (
        <div className="leaf-m-result__icon" data-status={status}>
          {resolvedIcon}
        </div>
      ) : null}

      {resolvedTitle !== null && resolvedTitle !== undefined ? (
        <div className="leaf-m-result__title">{resolvedTitle}</div>
      ) : null}

      {description !== undefined && description !== null ? (
        <div className="leaf-m-result__description">{description}</div>
      ) : null}

      {children ? <div className="leaf-m-result__content">{children}</div> : null}

      {extra !== undefined && extra !== null ? (
        <div className="leaf-m-result__extra">{extra}</div>
      ) : null}
    </div>
  );
}
