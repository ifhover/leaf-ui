import { LinkButton, Skeleton, Tabs } from '@ifhover/leaf-ui';
import { ArrowRight, LayoutGrid, PanelLeft } from 'lucide-react';
import { lazy, Suspense, useState } from 'react';
import { useDocsTheme } from './docs-theme';
import { ComponentShowcase } from './home-components';
import { useDocsLocale } from './i18n';
import { isNeutralThemeColor, themeColorPresets } from './theme-colors';
import './home-showcase.scss';

const WorkspaceShowcase = lazy(() => import('./home-workspace'));

export function HomeShowcase() {
  const { t, url } = useDocsLocale();
  const [scene, setScene] = useState('components');
  const [workspaceVisited, setWorkspaceVisited] = useState(false);
  const { color: accent, setColor: setAccent } = useDocsTheme();

  return (
    <section
      className="leaf-showroom rp-not-doc"
      aria-label={t('组件场景预览', 'Component scene preview')}
    >
      <div className="leaf-showroom__toolbar">
        <Tabs
          type="segmented"
          overflow={false}
          aria-label={t('预览场景', 'Preview scene')}
          activeKey={scene}
          onChange={(key) => {
            setScene(key);
            if (key === 'workspace') setWorkspaceVisited(true);
          }}
          items={[
            {
              key: 'components',
              icon: <LayoutGrid size={15} aria-hidden="true" />,
              label: t('组件展示', 'Components'),
            },
            {
              key: 'workspace',
              icon: <PanelLeft size={15} aria-hidden="true" />,
              label: t('工作台', 'Workspace'),
            },
          ]}
        />
        <div className="leaf-showroom__toolbar-right">
          <fieldset className="leaf-showroom__colors" aria-label={t('场景主题色', 'Scene accent')}>
            {themeColorPresets.map(({ color, zh, en }) => {
              const neutral = isNeutralThemeColor(color);
              return (
                <button
                  key={color}
                  type="button"
                  aria-label={t(zh, en)}
                  aria-pressed={accent === color}
                  title={t(zh, en)}
                  style={{ color: neutral ? 'var(--leaf-site-text)' : color }}
                  onClick={() => setAccent(color)}
                />
              );
            })}
          </fieldset>
          <LinkButton size="sm" href={url('/components/index.html')}>
            {t('全部组件', 'All components')}
            <ArrowRight aria-hidden="true" />
          </LinkButton>
        </div>
      </div>
      <div hidden={scene !== 'components'}>
        <ComponentShowcase />
      </div>
      <div hidden={scene !== 'workspace'}>
        {workspaceVisited && (
          <Suspense fallback={<Skeleton />}>
            <WorkspaceShowcase />
          </Suspense>
        )}
      </div>
    </section>
  );
}
