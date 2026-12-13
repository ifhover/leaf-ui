import { CheckCircle2, ChevronDown, CircleAlert, Info, TriangleAlert, X } from 'lucide-react';
import { type MouseEvent, useState } from 'react';
import type { NoticeBarProps, NoticeBarTone } from './notice-bar-types';

const TONE_ICONS: Record<NoticeBarTone, typeof Info> = {
  neutral: Info,
  info: Info,
  success: CheckCircle2,
  warning: TriangleAlert,
  danger: CircleAlert,
};

/**
 * 移动端顶部引导与状态通知提示条（NoticeBar）。
 * 支持五种柔和语义色板、左侧图标、右侧操作插槽、多行折行/展开与可关闭能力。
 */
export function NoticeBar({
  tone = 'neutral',
  title,
  children,
  icon,
  extra,
  closable = false,
  onClose,
  wrap = false,
  expandable = false,
  defaultExpanded = false,
  onClick,
  className,
  style,
}: NoticeBarProps) {
  const [closed, setClosed] = useState(false);
  const [expanded, setExpanded] = useState(defaultExpanded);

  if (closed) return null;

  const DefaultIcon = TONE_ICONS[tone];
  const resolvedIcon =
    icon === null || icon === false ? null : icon !== undefined ? (
      icon
    ) : (
      <DefaultIcon size={16} strokeWidth={2} aria-hidden="true" />
    );

  const isMultiLine = wrap || (expandable && expanded) || title !== undefined;

  const handleClose = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setClosed(true);
    onClose?.();
  };

  const handleToggleExpand = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    setExpanded((prev) => !prev);
  };

  const classes = [
    'leaf-m-notice-bar',
    `leaf-m-notice-bar--${tone}`,
    isMultiLine ? 'leaf-m-notice-bar--wrap' : '',
    onClick ? 'leaf-m-notice-bar--interactive' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const contentNode = (
    <div className="leaf-m-notice-bar__content">
      {title !== undefined ? <div className="leaf-m-notice-bar__title">{title}</div> : null}
      {children !== undefined ? <div className="leaf-m-notice-bar__text">{children}</div> : null}
    </div>
  );

  return (
    <div
      role={tone === 'warning' || tone === 'danger' ? 'alert' : 'status'}
      className={classes}
      data-tone={tone}
      data-expanded={expandable && expanded ? 'true' : undefined}
      style={style}
    >
      {resolvedIcon !== null ? (
        <span className="leaf-m-notice-bar__icon" aria-hidden="true">
          {resolvedIcon}
        </span>
      ) : null}

      {onClick ? (
        <button type="button" className="leaf-m-notice-bar__trigger" onClick={onClick}>
          {contentNode}
        </button>
      ) : (
        contentNode
      )}

      {extra !== undefined ? <div className="leaf-m-notice-bar__extra">{extra}</div> : null}

      {expandable ? (
        <button
          type="button"
          className="leaf-m-notice-bar__action"
          aria-expanded={expanded}
          aria-label={expanded ? '收起提示' : '展开提示'}
          onClick={handleToggleExpand}
        >
          <ChevronDown className="leaf-m-notice-bar__arrow" size={16} aria-hidden="true" />
        </button>
      ) : null}

      {closable ? (
        <button
          type="button"
          className="leaf-m-notice-bar__action"
          aria-label="关闭提示"
          onClick={handleClose}
        >
          <X size={15} strokeWidth={2} aria-hidden="true" />
        </button>
      ) : null}
    </div>
  );
}
