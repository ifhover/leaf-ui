import { ChevronDown } from 'lucide-react';
import { type CSSProperties, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Tag } from '../tag/tag';
import type { FilterBarProps, FilterBarTagsProps } from './filter-bar-types';

/**
 * 已选筛选条件横向标签条（FilterBarTags）。
 * 左侧条件区域独立横向滚动，并根据当前可滚动方向动态呈现半透明渐变阴影；
 * 右侧「清空」按钮始终固定，不随左侧滚动而移出视口。
 */
export function FilterBarTags({
  tags,
  onRemove,
  onClear,
  clearText = '清空',
  showClear,
  className,
  style,
}: FilterBarTagsProps) {
  const trackRef = useRef<HTMLDivElement>(null);
  const [fade, setFade] = useState({ left: false, right: false });

  const signature = useMemo(() => tags.map((tag) => tag.key).join('|'), [tags]);

  const syncFade = useCallback(() => {
    const el = trackRef.current;
    if (!el) {
      setFade((prev) => (prev.left || prev.right ? { left: false, right: false } : prev));
      return;
    }
    const left = el.scrollLeft > 2;
    const right = el.scrollLeft + el.clientWidth < el.scrollWidth - 2;
    setFade((prev) => (prev.left === left && prev.right === right ? prev : { left, right }));
  }, []);

  useEffect(() => {
    if (!signature) {
      setFade((prev) => (prev.left || prev.right ? { left: false, right: false } : prev));
      return;
    }

    const rafId = window.requestAnimationFrame(() => {
      syncFade();
    });

    const el = trackRef.current;
    let observer: ResizeObserver | undefined;
    if (el && typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(() => {
        syncFade();
      });
      observer.observe(el);
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [signature, syncFade]);

  if (tags.length === 0) return null;

  const hasClearBtn = showClear ?? Boolean(onClear);
  const rootClasses = ['leaf-m-filter-bar__tags', className ?? ''].filter(Boolean).join(' ');

  return (
    <section className={rootClasses} style={style} aria-label="已选筛选条件">
      <div
        className="leaf-m-filter-bar__tags-wrap"
        data-fade-left={fade.left ? 'true' : undefined}
        data-fade-right={fade.right ? 'true' : undefined}
      >
        <div
          ref={trackRef}
          className="leaf-m-filter-bar__tags-track"
          data-testid="leaf-m-filter-bar-tags-track"
          onScroll={syncFade}
        >
          {tags.map((tag) => {
            const handleRemove = () => {
              if (tag.onRemove) tag.onRemove();
              else onRemove?.(tag.key);
            };
            const labelText =
              typeof tag.label === 'string' || typeof tag.label === 'number'
                ? String(tag.label)
                : tag.key;
            return (
              <Tag
                key={tag.key}
                tone="primary"
                shape="pill"
                size="md"
                closable
                closeAriaLabel={`移除条件：${labelText}`}
                onClick={handleRemove}
                onClose={handleRemove}
              >
                {tag.label}
              </Tag>
            );
          })}
        </div>
      </div>

      {hasClearBtn ? (
        <button type="button" className="leaf-m-filter-bar__clear" onClick={onClear}>
          {clearText}
        </button>
      ) : null}
    </section>
  );
}

/**
 * 移动端筛选栏（FilterBar）。
 * 顶部提供等分筛选按钮行（激活高亮、角标、展开指示箭头），下方按需自动挂载横向已选条件条。
 */
export function FilterBar({
  items,
  tags,
  onRemoveTag,
  onClearTags,
  clearText,
  bordered = false,
  className,
  style,
}: FilterBarProps) {
  const classes = [
    'leaf-m-filter-bar',
    bordered ? 'leaf-m-filter-bar--bordered' : '',
    className ?? '',
  ]
    .filter(Boolean)
    .join(' ');

  const cols = Math.max(1, items.length);
  const rowStyle = {
    '--leaf-m-filter-bar-cols': String(cols),
  } as CSSProperties;

  return (
    <div className={classes} style={style} data-bordered={bordered ? 'true' : undefined}>
      <div className="leaf-m-filter-bar__row" style={rowStyle} role="toolbar" aria-label="筛选条件">
        {items.map((item) => {
          const hasIcon = item.icon !== null;
          const iconPosition = item.iconPosition ?? 'right';
          const iconNode = hasIcon ? (
            <span
              className="leaf-m-filter-bar__icon"
              data-default-chevron={item.icon === undefined ? 'true' : undefined}
              aria-hidden="true"
            >
              {item.icon !== undefined ? item.icon : <ChevronDown size={13} strokeWidth={2} />}
            </span>
          ) : null;

          const badgeText =
            typeof item.badge === 'number' && item.badge > 0 ? `(${item.badge})` : null;

          return (
            <button
              key={item.key}
              type="button"
              className="leaf-m-filter-bar__btn"
              disabled={item.disabled}
              data-active={item.active ? 'true' : undefined}
              data-open={item.open ? 'true' : undefined}
              aria-expanded={item.open}
              onClick={item.onClick}
            >
              {iconPosition === 'left' ? iconNode : null}
              <span className="leaf-m-filter-bar__label">
                {item.label}
                {badgeText}
              </span>
              {iconPosition === 'right' ? iconNode : null}
            </button>
          );
        })}
      </div>

      {tags && tags.length > 0 ? (
        <FilterBarTags
          tags={tags}
          onRemove={onRemoveTag}
          onClear={onClearTags}
          clearText={clearText}
        />
      ) : null}
    </div>
  );
}
