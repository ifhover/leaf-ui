import './component-example.scss';
import { Button, Tabs } from '@ifhover/leaf-ui';
import { Code2, Eye } from 'lucide-react';
import { type CSSProperties, type ReactNode, useRef, useState } from 'react';
import { CopyButton } from './copy-button';
import { useDocsLocale } from './i18n';
import { Icon } from './icon';

interface ComponentExampleProps {
  title?: string;
  /** Stable identity for structured docs; the remark plugin supplies the heading title. */
  exampleId?: string;
  preview: ReactNode;
  children: ReactNode;
  fileName?: string;
  /** Preview width in pixels or a CSS length; always limited to the available space. */
  width?: CSSProperties['width'];
}

/** A build-highlighted MDX code fence paired with its live React preview. */
export function ComponentExample({
  title,
  preview,
  children,
  fileName = 'example.tsx',
  width = 480,
}: ComponentExampleProps) {
  const { t } = useDocsLocale();
  const [view, setView] = useState<'preview' | 'code'>('preview');
  const [wrapCode, setWrapCode] = useState(false);
  const sourceRef = useRef<HTMLDivElement>(null);

  function copySource() {
    return sourceRef.current?.querySelector('code')?.textContent ?? '';
  }

  return (
    <section
      className="leaf-component-example"
      aria-label={
        title ? t(`${title}示例`, `${title} example`) : t('组件示例', 'Component example')
      }
      data-view={view}
      data-wrap-code={wrapCode}
    >
      <div className="leaf-component-example__toolbar rp-not-doc">
        <Tabs
          type="segmented"
          size="sm"
          overflow={false}
          aria-label={t('示例视图', 'Example view')}
          activeKey={view}
          onChange={(key) => setView(key as 'preview' | 'code')}
          items={[
            {
              key: 'preview',
              icon: <Eye size={14} aria-hidden="true" />,
              label: t('预览', 'Preview'),
            },
            {
              key: 'code',
              icon: <Code2 size={14} aria-hidden="true" />,
              label: t('代码', 'Code'),
            },
          ]}
        />
        <div className="leaf-component-example__actions">
          {view === 'code' && (
            <>
              <span className="leaf-component-example__filename">
                <Icon name="code" width="14" height="14" />
                {fileName}
              </span>
              <Button
                size="icon-sm"
                variant="outline"
                className="leaf-component-example__wrap"
                aria-label={t('切换代码换行', 'Toggle line wrapping')}
                title={t('切换代码换行', 'Toggle line wrapping')}
                aria-pressed={wrapCode}
                onClick={() => setWrapCode(!wrapCode)}
              >
                <Icon name="wrap" />
              </Button>
            </>
          )}
          <CopyButton text={copySource} label={t('复制代码', 'Copy code')} />
        </div>
      </div>
      <div className="leaf-component-example__stage">
        <div className="leaf-component-example__preview rp-not-doc" hidden={view !== 'preview'}>
          <div className="leaf-component-example__preview-content" style={{ width }}>
            {preview}
          </div>
        </div>
        <div className="leaf-component-example__code" hidden={view !== 'code'}>
          <div className="leaf-component-example__code-viewport">
            <div className="leaf-component-example__source" ref={sourceRef}>
              {children}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
