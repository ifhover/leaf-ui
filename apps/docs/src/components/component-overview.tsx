import './component-overview.scss';
import { Link } from '@rspress/core/theme-original';
import { memo, useEffect, useRef, useState } from 'react';
import { componentCatalog } from './component-catalog';
import { ComponentFilter } from './component-filter';
import { ComponentPreview, type PreviewSlug } from './component-previews';
import { matchesComponentQuery } from './docs-search-model';
import { useDocsLocale } from './i18n';

// Only mount previews near the viewport. Reserve the tile even before hydration.
const Preview = memo(function Preview({ slug, eager }: { slug: PreviewSlug; eager: boolean }) {
  const tile = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const element = tile.current;
    if (!element || eager) return;
    if (typeof IntersectionObserver === 'undefined') {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => setVisible(Boolean(entry?.isIntersecting)),
      { rootMargin: '480px 0px' },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, [eager]);

  return (
    <div
      className="leaf-component-card__preview"
      ref={tile}
      inert={slug !== 'tabs'}
      aria-hidden="true"
    >
      {(visible || eager) && <ComponentPreview slug={slug} />}
    </div>
  );
});

export function ComponentOverview() {
  const { english, t, url } = useDocsLocale();
  const [query, setQuery] = useState('');
  const components = componentCatalog.filter((component) =>
    matchesComponentQuery(query, component.join(' ')),
  );
  const groups = [...new Set(components.map(([, , , zh, en]) => t(zh, en)))];

  return (
    <div className="leaf-component-overview rp-not-doc">
      <ComponentFilter
        value={query}
        onChange={setQuery}
        label={t('过滤所有组件', 'Filter all components')}
      />
      {components.length === 0 && (
        <p className="leaf-component-overview__empty" role="status">
          {t('没有匹配的组件，试试其他关键词。', 'No matching components. Try another keyword.')}
        </p>
      )}
      {groups.map((group) => (
        <section key={group} className="leaf-component-group">
          <h2>{group}</h2>
          <div className="leaf-component-grid">
            {components
              .filter(([, , , zh, en]) => t(zh, en) === group)
              .map(([name, label, slug]) => (
                <div className="leaf-component-card" key={slug}>
                  <Preview slug={slug} eager={group === groups[0]} />
                  <h3>
                    <Link href={url(`/components/${slug}.html`)}>
                      {name}
                      {!english && <span>{label}</span>}
                    </Link>
                  </h3>
                </div>
              ))}
          </div>
        </section>
      ))}
    </div>
  );
}
