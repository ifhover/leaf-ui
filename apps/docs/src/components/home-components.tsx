import {
  Avatar,
  AvatarGroup,
  Button,
  Card,
  CardTitle,
  Checkbox,
  DataCard,
  Divider,
  FileList,
  Flex,
  Input,
  Progress,
  Radio,
  Select,
  Slider,
  Switch,
  Tabs,
  Tag,
} from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { IconGithub } from '@rspress/core/theme-original';
import { Check, Eye, LockKeyhole, Mail, TrendingUp } from 'lucide-react';
import { useId, useState } from 'react';
import { useDocsLocale } from './i18n';
import './home-components.scss';

const dailyViews = [
  120, 212, 175, 238, 302, 210, 186, 196, 260, 247, 184, 324, 264, 332, 199, 206, 277, 310, 254,
  161, 256, 287, 298, 185, 236, 214, 308, 273, 360, 332,
];

const previous30DayTotal = 6580;

function sumViews(views: number[]) {
  return views.reduce((sum, count) => sum + count, 0);
}

function PageViewsTrend({ views }: { views: number[] }) {
  const { t } = useDocsLocale();
  const gradientId = useId();
  const peak = Math.max(...views);
  const low = Math.min(...views);
  const step = 140 / (views.length - 1);
  const points = views.map((count, index) => ({
    count,
    x: 4 + index * step,
    y: 46 - ((count - low) / (peak - low)) * 40,
  }));
  const line = points
    .map(({ x, y }, index) => {
      const previous = points[index - 1];
      if (!previous) return `M${x} ${y}`;
      const middle = x - step / 2;
      return `C${middle} ${previous.y} ${middle} ${y} ${x} ${y}`;
    })
    .join(' ');
  const dayLabel = (daysAgo: number) => {
    if (daysAgo === 0) return t('今天', 'Today');
    if (daysAgo === 1) return t('昨天', 'Yesterday');
    return t(`${daysAgo} 天前`, `${daysAgo} days ago`);
  };

  return (
    <svg
      className="leaf-component-scene__chart"
      viewBox="0 0 148 56"
      role="img"
      aria-label={t(`每日访问趋势，单日最高 ${peak} 次`, `Daily views, peak of ${peak}`)}
    >
      <defs>
        <linearGradient id={gradientId} x2="0" y2="1">
          <stop stopColor="currentColor" stopOpacity={0.22} />
          <stop offset="1" stopColor="currentColor" stopOpacity={0} />
        </linearGradient>
      </defs>
      <path d={`${line} V56 H4 Z`} fill={`url(#${gradientId})`} />
      <path d={line} stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" fill="none" />
      {points.map(({ count, x, y }, index) => {
        const daysAgo = views.length - index - 1;
        return (
          <g key={daysAgo}>
            <title>{`${dayLabel(daysAgo)} · ${count}`}</title>
            <rect x={x - step / 2} width={step} height={56} fill="transparent" />
            <circle cx={x} cy={y} r={3.5} />
          </g>
        );
      })}
    </svg>
  );
}

function PageViews() {
  const { t } = useDocsLocale();
  const [period, setPeriod] = useState('30');
  const days = Number(period);
  const views = dailyViews.slice(-days);
  const total = sumViews(views);
  const average = Math.round(total / days);
  const previous = days === 30 ? previous30DayTotal : sumViews(dailyViews.slice(-2 * days, -days));
  const growth = ((total - previous) / previous).toLocaleString('en-US', {
    style: 'percent',
    signDisplay: 'exceptZero',
    maximumFractionDigits: 1,
  });

  return (
    <DataCard
      icon={<Eye />}
      title={t('页面访问量', 'Page views')}
      description={t(`日均 ${average} 次`, `${average} per day`)}
      value={<span aria-live="polite">{total.toLocaleString('en-US')}</span>}
      valueDescription={
        <>
          <span className="leaf-component-scene__growth">
            <TrendingUp size={14} aria-hidden="true" />
            {growth}
          </span>
          {t(`较前 ${days} 天`, `vs prev. ${days}d`)}
        </>
      }
      chart={<PageViewsTrend views={views} />}
      extra={
        <Tabs
          type="segmented"
          size="sm"
          overflow={false}
          aria-label={t('统计周期', 'Reporting period')}
          activeKey={period}
          onChange={setPeriod}
          items={[
            { key: '7', label: t('7 天', '7D') },
            { key: '30', label: t('30 天', '30D') },
          ]}
        />
      }
    />
  );
}

function SignIn() {
  const { t } = useDocsLocale();
  const id = useId();
  const [signedIn, setSignedIn] = useState('');
  return (
    <Card className="leaf-component-scene__signin">
      <form
        className="leaf-component-scene__login"
        aria-labelledby={id}
        autoComplete="off"
        onChange={() => setSignedIn('')}
        onSubmit={(event) => {
          event.preventDefault();
          event.currentTarget.reset();
          setSignedIn('email');
        }}
      >
        <div className="leaf-component-scene__login-brand">
          <img src={withBase('/leaf.svg')} width={24} height={24} alt="" data-no-zoom />
          Leafui
        </div>
        <CardTitle id={id}>{t('登录工作区', 'Sign in to your workspace')}</CardTitle>
        <div className="leaf-component-scene__field">
          <label htmlFor={`${id}-email`}>{t('邮箱', 'Email')}</label>
          <Input
            id={`${id}-email`}
            type="email"
            required
            prefix={<Mail size={16} />}
            placeholder="name@example.com"
          />
        </div>
        <div className="leaf-component-scene__field">
          <label htmlFor={`${id}-password`}>{t('密码', 'Password')}</label>
          <Input
            id={`${id}-password`}
            type="password"
            required
            prefix={<LockKeyhole size={16} />}
            placeholder={t('请输入密码', 'Enter your password')}
          />
        </div>
        <Button type="submit" variant="solid" fullWidth aria-live="polite">
          {signedIn === 'email' && <Check aria-hidden="true" />}
          {signedIn === 'email' ? t('已登录', 'Signed in') : t('登录', 'Sign in')}
        </Button>
        <Divider style={{ marginBlock: 0, color: 'var(--leaf-color-text-subtle)' }}>or</Divider>
        <div className="leaf-component-scene__providers">
          {['Google', 'GitHub'].map((provider) => (
            <Button key={provider} type="button" fullWidth onClick={() => setSignedIn(provider)}>
              {provider === 'Google' ? (
                <img src={withBase('/google.svg')} width={16} height={16} alt="" data-no-zoom />
              ) : (
                <IconGithub
                  color="#8957e5"
                  width={17}
                  height={17}
                  aria-hidden="true"
                  focusable="false"
                />
              )}
              <span aria-live="polite">
                {signedIn === provider
                  ? t('已登录', 'Signed in')
                  : t(`使用 ${provider} 登录`, `Sign in with ${provider}`)}
              </span>
            </Button>
          ))}
        </div>
      </form>
    </Card>
  );
}

function ProjectTeam() {
  const { t } = useDocsLocale();
  return (
    <div className="leaf-component-scene__teams">
      <AvatarGroup variant="tilted" size={52} aria-label={t('设计成员', 'Design team')}>
        <Avatar src={withBase('/media/avatar-lin.webp')} alt={t('小林', 'Lin')} />
        <Avatar src={withBase('/media/artwork-coast.webp')} alt={t('小屿', 'Isla')} />
        <Avatar src={withBase('/media/avatar-sakura.webp')} alt={t('小满', 'Xiaoman')} />
        <Avatar src={withBase('/media/avatar-ning.webp')} alt={t('小宁', 'Ning')} />
        <Avatar src={withBase('/media/artwork-valley.webp')} alt={t('云川', 'Yun')} />
        <Avatar src={withBase('/media/avatar-yue.webp')} alt={t('小悦', 'Yue')} />
      </AvatarGroup>
      <AvatarGroup size={52} aria-label={t('开发成员', 'Engineering team')}>
        <Avatar src={withBase('/media/avatar-sky.webp')} alt={t('亦舟', 'Yizhou')} />
        <Avatar src={withBase('/media/avatar-yue.webp')} alt={t('小悦', 'Yue')} />
        <Avatar src={withBase('/media/artwork-valley.webp')} alt={t('云川', 'Yun')} />
        <Avatar src={withBase('/media/avatar-an.webp')} alt={t('安然', 'An')} />
        <Avatar src={withBase('/media/avatar-lin.webp')} alt={t('小林', 'Lin')} />
        <Avatar src={withBase('/media/artwork-coast.webp')} alt={t('小屿', 'Isla')} />
      </AvatarGroup>
    </div>
  );
}

function ProjectFiles() {
  const { t } = useDocsLocale();
  return (
    <FileList
      data-leaf-surface="muted"
      items={[
        { uid: 'guide', name: t('品牌设计指南.pdf', 'Brand guidelines.pdf'), size: 2457600 },
        { uid: 'plan', name: t('迭代计划.xlsx', 'Sprint plan.xlsx'), size: 184320 },
        { uid: 'icons', name: t('图标资源.zip', 'Icon assets.zip'), size: 4521984 },
        {
          uid: 'demo',
          name: t('交互演示.mp4', 'Interaction demo.mp4'),
          size: 18874368,
          status: 'uploading',
          percent: 64,
        },
      ]}
    />
  );
}

function ControlSamples() {
  const { t } = useDocsLocale();
  const radioName = useId();
  const options = [
    { value: 'a', label: t('选项一', 'Option 1') },
    { value: 'b', label: t('选项二', 'Option 2') },
    { value: 'c', label: t('选项三', 'Option 3') },
  ];

  return (
    <Card>
      <Flex className="leaf-component-scene__controls" direction="column" gap="md">
        <div className="leaf-component-scene__buttons">
          {(['solid', 'outline', 'ghost', 'danger'] as const).map((variant) => (
            <Button key={variant} variant={variant} fullWidth>
              {t('按钮', 'Button')}
            </Button>
          ))}
        </div>
        <Flex
          role="radiogroup"
          aria-label={t('单选框', 'Radio buttons')}
          justify="space-between"
          gap="sm"
          wrap
        >
          {options.map(({ value, label }) => (
            <Radio key={value} name={radioName} value={value} defaultChecked={value === 'a'}>
              {label}
            </Radio>
          ))}
        </Flex>
        <Flex
          role="group"
          aria-label={t('多选框', 'Checkboxes')}
          justify="space-between"
          gap="sm"
          wrap
        >
          {options.map(({ value, label }) => (
            <Checkbox key={value} value={value} defaultChecked={value !== 'b'}>
              {label}
            </Checkbox>
          ))}
        </Flex>
        <div className="leaf-component-scene__selects">
          <Select
            aria-label={t('单选下拉框', 'Single select')}
            options={options}
            placeholder={t('请选择', 'Select')}
          />
          <Select
            aria-label={t('多选下拉框', 'Multiple select')}
            options={options}
            variant="muted"
            multiple
            defaultValue={['b']}
            placeholder={t('请选择', 'Select')}
          />
        </div>
      </Flex>
    </Card>
  );
}

export function ComponentShowcase() {
  const { t } = useDocsLocale();
  return (
    <section className="leaf-component-scene" aria-label={t('组件展示', 'Component showcase')}>
      <SignIn />
      <div className="leaf-component-scene__samples">
        <ProjectFiles />
        <ControlSamples />
      </div>
      <div className="leaf-component-scene__summary">
        <ProjectTeam />
        <Card>
          <Flex direction="column" gap="sm">
            {(['soft', 'solid'] as const).map((variant) => (
              <Flex key={variant} justify="space-between" gap={4} wrap>
                {['default', 'info', 'success', 'warning', 'danger'].map((color) => (
                  <Tag key={color} color={color} variant={variant}>
                    {t('标签', 'Tag')}
                  </Tag>
                ))}
              </Flex>
            ))}
            <Flex align="center" justify="space-between" gap="sm" wrap>
              <Switch size="sm" defaultChecked>
                {t('小号', 'Small')}
              </Switch>
              <Switch>{t('中号', 'Medium')}</Switch>
              <Switch size="lg" defaultChecked>
                {t('大号', 'Large')}
              </Switch>
            </Flex>
            <Slider range defaultValue={[20, 70]} aria-label={t('范围滑块', 'Range slider')} />
            <Progress percent={60} steps={10} aria-label={t('分段进度', 'Step progress')} />
          </Flex>
        </Card>
        <PageViews />
      </div>
    </section>
  );
}
