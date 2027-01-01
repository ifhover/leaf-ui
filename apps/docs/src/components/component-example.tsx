import './component-example.scss';
import { Button } from '@ifhover/leaf-ui';
import { type CSSProperties, type ReactNode, useEffect, useId, useRef, useState } from 'react';
import { CopyButton } from './copy-button';
import { useDocsLocale } from './i18n';
import { Icon } from './icon';

const COLLAPSED_HEIGHT = 192;

interface ComponentExampleProps {
  title?: string;
  /** Stable identity for structured docs; the remark plugin supplies the heading title. */
  exampleId?: string;
  preview: ReactNode;
  previewSurface?: 'plain' | 'muted';
  children: ReactNode;
  fileName?: string;
  /** Preview width in pixels or a CSS length; always limited to the available space. */
  width?: CSSProperties['width'];
}

/** A build-highlighted MDX code fence paired with its live React preview. */
export function ComponentExample({
  title,
  preview,
  previewSurface,
  children,
  fileName = 'example.tsx',
  width = 480,
}: ComponentExampleProps) {
  const { t } = useDocsLocale();
  const [sourceHeight, setSourceHeight] = useState(0);
  const collapsible = sourceHeight > COLLAPSED_HEIGHT;
  const [expanded, setExpanded] = useState(false);
  const sourceId = useId();
  const [wrapCode, setWrapCode] = useState(false);
  const codeRef = useRef<HTMLDivElement>(null);
  const sourceRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const source = sourceRef.current;
    if (!source) return;

    // The rendered height also accounts for line wrapping and viewport changes.
    const observer = new ResizeObserver(([entry]) => {
      if (entry) setSourceHeight(entry.contentRect.height);
    });
    observer.observe(source);
    return () => observer.disconnect();
  }, []);

  function toggleExpanded() {
    const code = codeRef.current;
    if (expanded && code) {
      const top = Number.parseFloat(getComputedStyle(code).scrollMarginTop);
      if (code.getBoundingClientRect().top < top) {
        code.scrollIntoView({ block: 'start', behavior: 'instant' });
      }
    }
    setExpanded(!expanded);
  }

  function copySource() {
    return sourceRef.current?.querySelector('code')?.textContent ?? '';
  }

  return (
    <section
      className="leaf-component-example"
      aria-label={
        title ? t(`${title}示例`, `${title} example`) : t('组件示例', 'Component example')
      }
      data-wrap-code={wrapCode}
    >
      <div
        className="leaf-component-example__preview rp-not-doc"
        data-leaf-surface={previewSurface}
      >
        <div className="leaf-component-example__preview-content" style={{ width }}>
          {preview}
        </div>
      </div>
      <div
        className="leaf-component-example__code"
        data-collapsed={collapsible && !expanded}
        ref={codeRef}
      >
        <div className="leaf-component-example__actions leaf-docs-code-actions rp-not-doc">
          <span className="leaf-component-example__filename">
            <Icon name="code" width={15} height={15} />
            {fileName}
          </span>
          <Button
            size="icon-sm"
            className="leaf-component-example__wrap"
            aria-label={t('切换代码换行', 'Toggle line wrapping')}
            title={t('切换代码换行', 'Toggle line wrapping')}
            aria-pressed={wrapCode}
            onClick={() => setWrapCode(!wrapCode)}
          >
            <Icon name="wrap" />
          </Button>
          <CopyButton text={copySource} label={t('复制代码', 'Copy code')} iconOnly />
        </div>
        <div
          className="leaf-component-example__viewport"
          id={sourceId}
          style={{ maxHeight: expanded && collapsible ? sourceHeight : COLLAPSED_HEIGHT }}
        >
          <div className="leaf-component-example__source" ref={sourceRef}>
            {children}
          </div>
        </div>
        {collapsible && (
          <div className="leaf-component-example__expand rp-not-doc">
            <Button
              size="sm"
              variant="outline"
              className="leaf-component-example__toggle"
              aria-controls={sourceId}
              aria-expanded={expanded}
              onClick={toggleExpanded}
            >
              {expanded ? t('收起代码', 'Collapse code') : t('展开代码', 'Expand code')}
              <Icon name="chevron" width={14} height={14} />
            </Button>
          </div>
        )}
      </div>
    </section>
  );
}
