import {
  AutoComplete,
  Avatar,
  Badge,
  Breadcrumb,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Calendar,
  Card,
  CardTitle,
  Cascader,
  Checkbox,
  Collapse,
  ColorPicker,
  ConfigProvider,
  DataCard,
  DatePicker,
  DateRangePicker,
  Divider,
  FileList,
  Flex,
  Form,
  FormField,
  Input,
  InputNumber,
  InputOTP,
  LinkButton,
  Pagination,
  Progress,
  Radio,
  Result,
  Scrollbar,
  Select,
  Skeleton,
  Slider,
  Steps,
  Switch,
  Table,
  Tabs,
  Tag,
  Textarea,
  Tree,
  TreeSelect,
  Upload,
  VirtualList,
} from '@ifhover/leaf-ui';
import { useDark, withBase } from '@rspress/core/runtime';
import {
  ArrowUpRight,
  Bell,
  Bold,
  Check,
  CircleCheck,
  CircleQuestionMark,
  Download,
  Ellipsis,
  FileText,
  Folder,
  House,
  Italic,
  Link2,
  Mail,
  MessageCircle,
  Minus,
  Moon,
  Plus,
  Search,
  Share2,
  ShieldCheck,
  Star,
  Strikethrough,
  Sun,
  Trash2,
  Underline,
  UserRound,
  Users,
} from 'lucide-react';
import type { ReactNode } from 'react';
import { AlertBasic } from '../examples/alert/basic';
import { AvatarBasic } from '../examples/avatar/basic';
import { AlertBasic as EnglishAlert } from '../examples/en/alert/basic';
import { AvatarBasic as EnglishAvatars } from '../examples/en/avatar/basic';
import { MenuBasic as EnglishMenu } from '../examples/en/menu/basic';
import { LoadingBasic } from '../examples/loading/basic';
import { MenuBasic } from '../examples/menu/basic';
import type { componentCatalog } from './component-catalog';
import { useDocsTheme } from './docs-theme';
import { useDocsLocale } from './i18n';
import { overlayPreviews } from './overlay-previews';
import { isNeutralThemeColor, themeColorPresets } from './theme-colors';

export type PreviewSlug = (typeof componentCatalog)[number][2];
export type PreviewLocale = ReturnType<typeof useDocsLocale>;

function ThemePreview({ t }: PreviewLocale) {
  const { color } = useDocsTheme();
  const accents = themeColorPresets
    .map((preset) => preset.color)
    .filter((accent) => !isNeutralThemeColor(accent) && accent !== color);
  return (
    <Flex justify="center" gap={12}>
      {[color, ...accents.slice(0, 2)].map((primaryColor) => (
        <ConfigProvider key={primaryColor} theme={{ primaryColor }}>
          <Flex direction="column" align="center" gap={14}>
            <Flex gap="sm" align="center">
              <Checkbox defaultChecked />
              <Switch defaultChecked />
            </Flex>
            <Button variant="solid" fullWidth>
              {t('确定', 'Apply')}
            </Button>
          </Flex>
        </ConfigProvider>
      ))}
    </Flex>
  );
}

function MemberTable({ t }: PreviewLocale) {
  return (
    <Table
      size="sm"
      variant="card"
      rowKey="photo"
      data={[
        { photo: 'lin', name: t('林澈', 'Lin'), team: t('设计', 'Design'), count: 8 },
        { photo: 'yue', name: t('周岚', 'Yue'), team: t('产品', 'Product'), count: 3 },
        { photo: 'ning', name: t('陈宁', 'Ning'), team: t('研发', 'Dev'), count: 12 },
      ]}
      columns={[
        {
          dataIndex: 'name',
          title: t('成员', 'Name'),
          render: (_, member) => (
            <Flex align="center" gap="sm">
              <Avatar size={22} alt="" src={withBase(`/media/avatar-${member.photo}.webp`)} />
              {member.name}
            </Flex>
          ),
        },
        { dataIndex: 'team', title: t('团队', 'Team') },
        { dataIndex: 'count', title: t('项目', 'Projects'), align: 'end' },
      ]}
      pagination={false}
    />
  );
}

function ColorPreview({ t }: PreviewLocale) {
  const { color } = useDocsTheme();
  const dark = useDark();
  const value = isNeutralThemeColor(color) ? (dark ? '#f5f5f5' : '#0d0d0d') : color;
  return (
    <Flex direction="column" gap="md" align="center">
      <ColorPicker value={value} showText aria-label={t('主题色', 'Theme color')} />
      <Flex gap="sm">
        {themeColorPresets
          .filter((preset) => !isNeutralThemeColor(preset.color))
          .map((preset) => (
            <ColorPicker
              key={preset.color}
              value={preset.color}
              aria-label={t(preset.zh, preset.en)}
            />
          ))}
      </Flex>
    </Flex>
  );
}

const previews = {
  'config-provider': ThemePreview,
  button: ({ t }) => (
    <>
      <Button variant="solid" fullWidth>
        <Plus />
        {t('新建', 'New')}
      </Button>
      <Button fullWidth>
        <Download />
        {t('下载', 'Download')}
      </Button>
      <Button variant="ghost" fullWidth>
        <Share2 />
        {t('分享', 'Share')}
      </Button>
      <Button variant="danger" fullWidth>
        <Trash2 />
        {t('删除', 'Delete')}
      </Button>
    </>
  ),
  'button-group': ({ t }) => (
    <Flex direction="column" align="center" gap="md">
      <ButtonGroup defaultValue="week">
        <ButtonGroupItem value="day">{t('日', 'Day')}</ButtonGroupItem>
        <ButtonGroupItem value="week">{t('周', 'Week')}</ButtonGroupItem>
        <ButtonGroupItem value="month">{t('月', 'Month')}</ButtonGroupItem>
      </ButtonGroup>
      <ButtonGroup multiple defaultValue={['bold']}>
        <ButtonGroupItem size="icon" value="bold" aria-label={t('粗体', 'Bold')}>
          <Bold />
        </ButtonGroupItem>
        <ButtonGroupItem size="icon" value="italic" aria-label={t('斜体', 'Italic')}>
          <Italic />
        </ButtonGroupItem>
        <ButtonGroupItem size="icon" value="underline" aria-label={t('下划线', 'Underline')}>
          <Underline />
        </ButtonGroupItem>
        <ButtonGroupItem size="icon" value="strike" aria-label={t('删除线', 'Strike')}>
          <Strikethrough />
        </ButtonGroupItem>
      </ButtonGroup>
    </Flex>
  ),
  'link-button': ({ t }) => (
    <Flex align="center" justify="center" gap={16}>
      <LinkButton>
        <Link2 size={16} />
        {t('复制链接', 'Copy link')}
      </LinkButton>
      <Divider type="vertical" />
      <LinkButton variant="secondary">
        {t('查看文档', 'Open docs')}
        <ArrowUpRight size={16} />
      </LinkButton>
    </Flex>
  ),
  divider: ({ t }) => (
    <Card size="sm">
      <Flex align="center" gap="sm">
        <Folder size={16} />
        {t('项目文件', 'Project files')}
      </Flex>
      <Divider />
      <Flex align="center" gap="sm">
        <Star size={16} />
        {t('我的收藏', 'Favorites')}
      </Flex>
    </Card>
  ),
  flex: () => (
    <Flex direction="column" gap={12}>
      {(['start', 'center', 'end'] as const).map((justify) => (
        <Flex key={justify} justify={justify} gap="sm">
          <div className="leaf-catalog-block" />
          <div className="leaf-catalog-block" />
          <div className="leaf-catalog-block" />
        </Flex>
      ))}
    </Flex>
  ),
  scrollbar: ({ t }) => (
    <Card size="sm">
      <Scrollbar height={128} orientation="vertical" scrollbar="always">
        {[
          t('品牌设计', 'Brand'),
          t('组件规范', 'Components'),
          t('界面插画', 'Illustrations'),
          t('图标资源', 'Icons'),
          t('项目资料', 'Projects'),
          t('归档', 'Archive'),
        ].map((name) => (
          <Flex key={name} align="center" gap="sm" style={{ height: 32 }}>
            <Folder size={16} />
            {name}
          </Flex>
        ))}
      </Scrollbar>
    </Card>
  ),
  menu: ({ english }) => <Card size="sm">{english ? <EnglishMenu /> : <MenuBasic />}</Card>,
  steps: ({ t }) => (
    <Steps
      current={1}
      labelPlacement="vertical"
      items={[
        { title: t('个人信息', 'Profile'), icon: <UserRound /> },
        { title: t('身份验证', 'Verify'), icon: <ShieldCheck /> },
        { title: t('完成', 'Finish'), icon: <CircleCheck /> },
      ]}
    />
  ),
  breadcrumb: ({ t }) => (
    <Flex justify="center">
      <Breadcrumb
        items={[
          { title: t('首页', 'Home'), icon: <House /> },
          { title: t('项目', 'Projects') },
          { title: t('设计', 'Design') },
        ]}
      />
    </Flex>
  ),
  pagination: () => (
    <Flex justify="center">
      <Pagination size="sm" defaultCurrent={2} total={40} />
    </Flex>
  ),
  tabs: ({ t }) => {
    const items = [
      { key: 'overview', label: t('概览', 'Home') },
      { key: 'activity', label: t('动态', 'Feed') },
      { key: 'settings', label: t('设置', 'Setup') },
    ];
    return (
      <Card size="sm">
        <Flex direction="column" gap="md">
          <Tabs block overflow={false} items={items} />
          <Tabs type="segmented" overflow={false} block defaultActiveKey="activity" items={items} />
        </Flex>
      </Card>
    );
  },
  table: MemberTable,
  'virtual-list': ({ t }) => (
    <Card size="sm">
      <VirtualList
        items={Array.from({ length: 100 }, (_, index) => index + 128)}
        itemKey={(id) => id}
        height={132}
        estimateSize={34}
        renderItem={(id) => (
          <Flex align="center" gap="sm" style={{ height: 34 }}>
            <FileText size={16} />
            {t('项目记录', 'Project log')} #{id}
          </Flex>
        )}
      />
    </Card>
  ),
  tag: ({ t }) => (
    <Flex direction="column" align="center" gap={12}>
      <Flex gap="sm">
        <Tag>{t('草稿', 'Draft')}</Tag>
        <Tag color="warning">{t('待审核', 'Review')}</Tag>
        <Tag color="success" icon={<Check />}>
          {t('通过', 'Done')}
        </Tag>
      </Flex>
      <Flex gap="sm">
        <Tag variant="solid" color="info">
          {t('进行中', 'Active')}
        </Tag>
        <Tag variant="solid" color="success">
          {t('已发布', 'Live')}
        </Tag>
        <Tag variant="solid" color="danger">
          {t('已驳回', 'Rejected')}
        </Tag>
      </Flex>
    </Flex>
  ),
  badge: ({ t }) => (
    <Flex align="center" justify="center" gap={28}>
      <Badge count={8}>
        <Button size="icon" aria-label={t('通知', 'Updates')}>
          <Bell />
        </Button>
      </Badge>
      <Badge dot>
        <Button size="icon" aria-label={t('邮件', 'Email')}>
          <Mail />
        </Button>
      </Badge>
      <Badge count={128}>
        <Button size="icon" aria-label={t('消息', 'Messages')}>
          <MessageCircle />
        </Button>
      </Badge>
    </Flex>
  ),
  avatar: ({ english }) => (english ? <EnglishAvatars /> : <AvatarBasic />),
  card: ({ t }) => (
    <Card
      size="sm"
      cover={
        <img
          className="leaf-catalog-cover"
          data-no-zoom
          src={withBase('/media/artwork-valley.webp')}
          alt=""
        />
      }
    >
      <CardTitle
        size="sm"
        description={t('风景油画系列', 'Landscape collection')}
        extra={<Ellipsis size={16} />}
      >
        {t('山谷漫游', 'The valley')}
      </CardTitle>
    </Card>
  ),
  'data-card': ({ t }) => (
    <DataCard
      title={t('活跃用户', 'Active users')}
      icon={<Users />}
      description={t('最近 7 天', 'Last 7 days')}
      extra={<CircleQuestionMark size={16} />}
      value="12,840"
      valueDescription={t('上周 12,205', '12,205 last week')}
      change={5.2}
    />
  ),
  collapse: ({ t }) => (
    <Collapse
      defaultActiveKey="project"
      items={[
        {
          key: 'project',
          label: t('项目简介', 'Overview'),
          children: t('团队共享的设计资源。', 'Shared design resources.'),
        },
        { key: 'members', label: t('项目成员', 'Members'), children: t('设计团队', 'Design team') },
      ]}
    />
  ),
  tree: ({ t }) => (
    <Card size="sm">
      <Tree
        showIcon
        defaultExpandAll
        defaultSelectedKeys={['icons']}
        data={[
          {
            key: 'design',
            title: t('设计资源', 'Design'),
            children: [
              { key: 'icons', title: t('图标', 'Icons') },
              { key: 'brand', title: t('品牌', 'Brand') },
            ],
          },
          { key: 'docs', title: t('项目文档', 'Docs') },
        ]}
      />
    </Card>
  ),
  'file-list': ({ t }) => (
    <FileList
      data-leaf-surface="muted"
      items={[
        { name: t('品牌设计指南.pdf', 'Brand guidelines.pdf'), size: 2457600 },
        { name: t('迭代计划.xlsx', 'Sprint plan.xlsx'), size: 184320 },
      ]}
    />
  ),
  upload: ({ t }) => <Upload drag multiple hint={t('支持上传多个文件', 'Select multiple files')} />,
  'input-otp': () => (
    <Flex justify="center">
      <InputOTP
        defaultValue="8264"
        length={6}
        separator={(index) => (index === 2 ? <Minus size={12} /> : null)}
      />
    </Flex>
  ),
  input: ({ t }) => (
    <Flex direction="column" gap={12}>
      <Input placeholder={t('搜索项目', 'Search projects')} prefix={<Search size={16} />} />
      <Input defaultValue="hello@leaf.design" prefix={<Mail size={16} />} />
    </Flex>
  ),
  'input-number': () => (
    <Flex direction="column" gap={12}>
      <InputNumber defaultValue={1280} grouping prefix="¥" />
      <InputNumber variant="split" defaultValue={3} />
    </Flex>
  ),
  textarea: ({ t }) => (
    <Textarea
      rows={3}
      maxLength={120}
      showCount
      defaultValue={t('写下你的下一个想法…', 'Share your next idea…')}
    />
  ),
  checkbox: ({ t }) => (
    <Flex direction="column" align="start" gap={12} style={{ justifySelf: 'center' }}>
      <Checkbox indeterminate>{t('所有通知', 'All notifications')}</Checkbox>
      <Checkbox defaultChecked>{t('项目动态', 'Project updates')}</Checkbox>
      <Checkbox>{t('每周摘要', 'Weekly digest')}</Checkbox>
    </Flex>
  ),
  radio: ({ t }) => (
    <Flex direction="column" align="start" gap={12} style={{ justifySelf: 'center' }}>
      <Radio defaultChecked icon={<Sun />}>
        {t('浅色模式', 'Light')}
      </Radio>
      <Radio icon={<Moon />}>{t('深色模式', 'Dark')}</Radio>
    </Flex>
  ),
  switch: ({ t }) => (
    <Flex direction="column" align="start" gap="md" style={{ justifySelf: 'center' }}>
      <Switch defaultChecked>{t('桌面通知', 'Notifications')}</Switch>
      <Switch>{t('自动保存', 'Auto-save')}</Switch>
    </Flex>
  ),
  slider: () => (
    <Card size="sm">
      <Flex direction="column" gap="md">
        <Slider defaultValue={44} />
        <Slider range defaultValue={[25, 76]} />
      </Flex>
    </Card>
  ),
  select: ({ t }) => {
    const options = [
      { label: t('设计团队', 'Design'), value: 'design' },
      { label: t('产品团队', 'Product'), value: 'product' },
    ];
    return (
      <Flex direction="column" gap={12}>
        <Select defaultValue="design" options={options} />
        <Select multiple defaultValue={['design', 'product']} options={options} />
      </Flex>
    );
  },
  'auto-complete': () => {
    const options = [{ value: 'leaf.design' }, { value: 'leaf.studio' }];
    return (
      <Flex direction="column" gap={6}>
        <AutoComplete defaultValue="leaf" options={options} />
        <Scrollbar
          className="leaf-floating leaf-autocomplete__panel"
          viewportClassName="leaf-floating__viewport"
        >
          <div className="leaf-floating__options">
            {options.map(({ value }, index) => (
              <div className="leaf-floating__option" key={value} data-highlighted={index === 0}>
                {value}
              </div>
            ))}
          </div>
        </Scrollbar>
      </Flex>
    );
  },
  cascader: ({ t }) => (
    <Cascader
      defaultValue={['asia', 'china', 'hangzhou']}
      options={[
        {
          label: t('亚洲', 'Asia'),
          value: 'asia',
          children: [
            {
              label: t('中国', 'China'),
              value: 'china',
              children: [{ label: t('杭州', 'Hangzhou'), value: 'hangzhou' }],
            },
          ],
        },
      ]}
    />
  ),
  'tree-select': ({ t }) => (
    <TreeSelect
      multiple
      defaultValue={['web', 'mobile']}
      options={[
        {
          value: 'engineering',
          label: t('研发', 'Engineering'),
          children: [
            { value: 'web', label: t('前端', 'Web') },
            { value: 'mobile', label: t('移动端', 'Mobile') },
          ],
        },
      ]}
    />
  ),
  'color-picker': ColorPreview,
  form: ({ t }) => (
    <Card size="sm">
      <Form layout="vertical" autoComplete="off">
        <FormField label={t('姓名', 'Name')} required>
          <Input defaultValue={t('林澈', 'Lin Chen')} />
        </FormField>
        <FormField label={t('工作邮箱', 'Work email')}>
          <Input defaultValue="lin@leaf.design" />
        </FormField>
      </Form>
    </Card>
  ),
  'date-picker': () => (
    <Flex direction="column" gap={12}>
      <DatePicker defaultValue={new Date(2026, 9, 15)} />
      <DatePicker picker="time" defaultValue="10:30" />
    </Flex>
  ),
  'date-range-picker': () => (
    <DateRangePicker
      style={{ width: '100%' }}
      defaultValue={[new Date(2026, 9, 26), new Date(2026, 10, 5)]}
    />
  ),
  calendar: () => (
    <div className="leaf-catalog-calendar">
      <Calendar fullscreen={false} defaultValue={new Date(2026, 9, 15)} />
    </div>
  ),
  alert: ({ english }) => (english ? <EnglishAlert /> : <AlertBasic />),
  result: ({ t }) => (
    <Result
      status="success"
      title={t('提交成功', 'Submitted')}
      extra={
        <Button variant="solid" size="sm">
          {t('返回首页', 'Go home')}
        </Button>
      }
    />
  ),
  loading: () => (
    <Flex justify="center">
      <LoadingBasic />
    </Flex>
  ),
  skeleton: () => (
    <Card size="sm">
      <Skeleton avatar rows={3} />
    </Card>
  ),
  progress: () => (
    <Card size="sm">
      <Flex direction="column" gap={12}>
        <Progress percent={45} />
        <Progress percent={76} />
        <Progress percent={100} status="success" />
      </Flex>
    </Card>
  ),
  ...overlayPreviews,
} satisfies Record<PreviewSlug, (locale: PreviewLocale) => ReactNode>;

// Tabs skip indicator measurement inside an inert ancestor. Exclude only their
// buttons from keyboard navigation so the selected tab can still be measured.
function skipTabStops(container: HTMLDivElement | null) {
  if (!container) return;
  for (const button of container.querySelectorAll('button')) button.tabIndex = -1;
}

export function ComponentPreview({ slug }: { slug: PreviewSlug }) {
  const locale = useDocsLocale();
  const Sample = previews[slug];
  return (
    <div
      className="leaf-catalog-sample"
      data-preview={slug}
      ref={slug === 'tabs' ? skipTabStops : undefined}
    >
      <Sample {...locale} />
    </div>
  );
}
