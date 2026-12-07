import { LinkButton } from '@ifhover/leaf-ui';
import { ArrowRight, Layers, Settings2, SlidersHorizontal } from 'lucide-react';
import { ButtonLink } from './button-link';
import { componentCatalog } from './component-catalog';
import { HomeShowcase } from './home-showcase';
import { useDocsLocale } from './i18n';
import { Icon } from './icon';
import { PackageInstall } from './package-install';

export function HomeLayout() {
  const { t, url } = useDocsLocale();
  const features = [
    {
      key: 'interactions',
      icon: <SlidersHorizontal size={18} aria-hidden="true" />,
      title: t('交互顺手，细节到位。', 'Small details. Smoother interactions.'),
      text: t(
        '清楚的状态反馈、克制的动效、完整的键盘操作。常用的交互，已经替你照顾好。',
        'Clear feedback, restrained motion and keyboard support. The everyday interactions are taken care of.',
      ),
    },
    {
      key: 'surfaces',
      icon: <Layers size={18} aria-hidden="true" />,
      title: t('安静一致，内容优先。', 'Quiet by default. Content first.'),
      text: t(
        '纯净的中性表面、实体细边框和轻阴影构成层次，让数据和内容成为主角。主题色收敛于主要操作与少数状态控件，标签页、菜单与表格默认保持黑白灰层级，接入品牌色后结构依然一致。',
        'Clean neutral surfaces, crisp borders and light shadows build the hierarchy and keep data in focus. Primary color stays focused on key actions and stateful controls, leaving tabs, menus and tables in quiet monochrome while keeping the structure consistent.',
      ),
    },
    {
      key: 'defaults',
      icon: <Settings2 size={18} aria-hidden="true" />,
      title: t('常用参数，只设一次。', 'Set it once. Use it everywhere.'),
      text: t(
        '按钮样式、输入提示、弹窗防误关，一处配置，全站沿用。省去重复传参，个别组件仍可单独调整。',
        'Share button styles, input hints and modal closing behavior across your app. Skip repeated props and override individual components when needed.',
      ),
      href: url(
        t(
          '/components/config-provider.html#组件默认值',
          '/components/config-provider.html#component-defaults',
        ),
      ),
    },
  ] as const;

  return (
    <main className="leaf-home">
      <section className="leaf-hero">
        <div className="leaf-hero__backdrop" aria-hidden="true">
          <div className="leaf-hero__aurora" />
          <div className="leaf-hero__beams" />
          <div className="leaf-hero__arc" />
        </div>
        <h1>
          <span className="leaf-hero__brand">
            {t('安静一致的 React 组件库', 'Quiet React components')}
          </span>
          <span className="leaf-hero__headline">
            {t('为工具与数据界面而打造', 'Built for tools and data interfaces.')}
          </span>
        </h1>
        <p>
          <span>
            {t(
              '面向桌面工具、管理后台与数据密集型应用，',
              'Designed for desktop tools, admin consoles, and data-dense apps',
            )}
          </span>{' '}
          <span>
            {t(
              '统一的尺寸、状态与键盘交互，让内容成为主角。',
              'with consistent sizing, states, and keyboard ergonomics.',
            )}
          </span>
        </p>
        <div className="leaf-hero__actions">
          <ButtonLink href={url('/guide/getting-started.html')}>
            {t('开始使用', 'Get started')}
            <Icon name="arrow" data-icon="inline-end" />
          </ButtonLink>
          <ButtonLink variant="outline" href={url('/components/index.html')}>
            {t(
              `浏览 ${componentCatalog.length} 个组件`,
              `Browse ${componentCatalog.length} components`,
            )}
          </ButtonLink>
        </div>
        <PackageInstall variant="hero" />
      </section>
      <HomeShowcase />
      <section className="leaf-features" aria-label={t('产品特点', 'Product features')}>
        {features.map((feature) => (
          <article key={feature.key} className="leaf-features__card">
            <span className="leaf-features__icon">{feature.icon}</span>
            <h2>{feature.title}</h2>
            <p>{feature.text}</p>
            {'href' in feature && (
              <LinkButton href={feature.href} size="sm">
                {t('了解组件默认值', 'Explore component defaults')}
                <ArrowRight aria-hidden="true" />
              </LinkButton>
            )}
          </article>
        ))}
      </section>
      <section className="leaf-next">
        <div>
          <h2>
            {t('从一个细节，做到整个产品。', 'Start with a detail. Build the whole product.')}
          </h2>
          <p>
            {t(
              '表单、导航、反馈与数据展示，遵循同一套几何与交互准则。',
              'Forms, navigation, feedback, and data display built on one coherent geometry and interaction model.',
            )}
          </p>
        </div>
        <ButtonLink variant="outline" href={url('/components/index.html')}>
          {t('查看全部组件', 'Explore all components')}
          <Icon name="arrow" data-icon="inline-end" />
        </ButtonLink>
      </section>
      <footer className="leaf-home-footer">
        <div className="leaf-home-footer__brand">
          <span>
            <Icon name="leaf" width="17" height="17" />
            Leaf UI
          </span>
          <p>{t('清晰的设计，自然的交互。', 'Clear design. Natural interaction.')}</p>
        </div>
        <nav className="leaf-home-footer__links" aria-label={t('页脚导航', 'Footer navigation')}>
          <LinkButton variant="secondary" size="sm" href={url('/guide/introduction.html')}>
            {t('指南', 'Guide')}
          </LinkButton>
          <LinkButton variant="secondary" size="sm" href={url('/components/index.html')}>
            {t('组件', 'Components')}
          </LinkButton>
          <LinkButton variant="secondary" size="sm" href={url('/api/index.html')}>
            API
          </LinkButton>
          <LinkButton variant="secondary" size="sm" href={url('/changelog.html')}>
            {t('更新记录', 'Changelog')}
          </LinkButton>
          <LinkButton
            variant="secondary"
            size="sm"
            href="https://github.com/ifhover/leaf-ui"
            target="_blank"
            rel="noreferrer"
          >
            GitHub
          </LinkButton>
        </nav>
      </footer>
    </main>
  );
}
