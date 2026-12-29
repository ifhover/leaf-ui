import {
  Avatar,
  AvatarGroup,
  Button,
  ButtonGroup,
  ButtonGroupItem,
  Card,
  Checkbox,
  Collapse,
  Form,
  FormField,
  Input,
  LinkButton,
  Progress,
  RadioGroup,
  Switch,
  Tabs,
  Tag,
} from '@ifhover/leaf-ui';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Archive,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  KeyRound,
  Link as LinkIcon,
  ListTodo,
  Mail,
  Plus,
  Send,
  ShieldCheck,
  Sprout,
  Trash2,
  UserPlus,
  UsersRound,
} from 'lucide-react';
import { useEffect, useId, useState } from 'react';
import { useDocsLocale } from './i18n';
import './home-components.scss';

export function ComponentShowcase() {
  const { t } = useDocsLocale();
  const id = useId();

  const [email, setEmail] = useState('lin@example.com');
  const [role, setRole] = useState('editor');
  const [sendCopy, setSendCopy] = useState(true);
  const [invited, setInvited] = useState(false);

  const [alignment, setAlignment] = useState('left');
  const [actionHint, setActionHint] = useState<string | null>(null);

  const [period, setPeriod] = useState<'week' | 'month' | 'quarter'>('week');
  const [notifyState, setNotifyState] = useState({
    updates: true,
    digest: false,
  });

  const [plan, setPlan] = useState('team');
  const [taskTab, setTaskTab] = useState<'all' | 'open' | 'done'>('all');
  const [tasks, setTasks] = useState([
    {
      id: 'tokens',
      zh: '同步导航与卡片间距规范',
      en: 'Align spacing tokens across cards',
      done: true,
    },
    {
      id: 'tabs',
      zh: '补充标签页计数徽标样式',
      en: 'Add counter badges to line tabs',
      done: true,
    },
    {
      id: 'collapse',
      zh: '完善手风琴分离卡片变体',
      en: 'Refine separated accordion variant',
      done: false,
    },
    {
      id: 'docs',
      zh: '校验组件深色模式对比度',
      en: 'Verify dark theme border contrast',
      done: false,
    },
  ]);

  useEffect(() => {
    if (!invited) return;
    const timer = window.setTimeout(() => setInvited(false), 2200);
    return () => window.clearTimeout(timer);
  }, [invited]);

  const metricsByPeriod = {
    week: { completed: 128, rate: 96, goal: 72 },
    month: { completed: 486, rate: 94, goal: 84 },
    quarter: { completed: 1420, rate: 98, goal: 91 },
  }[period];

  const openCount = tasks.filter((item) => !item.done).length;
  const doneCount = tasks.filter((item) => item.done).length;
  const visibleTasks =
    taskTab === 'all'
      ? tasks
      : tasks.filter((item) => (taskTab === 'done' ? item.done : !item.done));

  return (
    <section
      className="leaf-component-scene"
      aria-label={t('组件组合展示', 'Component compositions')}
    >
      <div className="leaf-component-scene__column">
        <Card size="lg" role="region" aria-label={t('团队邀请卡片', 'Team invitation card')}>
          <div className="leaf-component-scene__sign-in">
            <span className="leaf-component-scene__brand" aria-hidden="true">
              <UserPlus size={20} />
            </span>
            <div>
              <h3 className="leaf-component-scene__sign-in-title">
                {t('邀请协作成员', 'Invite a teammate')}
              </h3>
              <p className="leaf-component-scene__description">
                {t('输入邮箱并指定工作区权限。', 'Send an invite with workspace permissions.')}
              </p>
            </div>
            <Form
              layout="vertical"
              aria-label={t('团队邀请表单', 'Team invitation form')}
              onSubmit={(event) => {
                event.preventDefault();
                setInvited(true);
              }}
            >
              <FormField label={t('成员邮箱', 'Email address')}>
                <Input
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  prefix={<Mail size={16} />}
                  autoComplete="off"
                />
              </FormField>
              <FormField label={t('访问权限', 'Access role')}>
                <ButtonGroup
                  size="sm"
                  value={role}
                  onValueChange={(next) => {
                    if (typeof next === 'string') setRole(next);
                  }}
                  aria-label={t('选择访问权限', 'Select access role')}
                  className="leaf-component-scene__role-group"
                >
                  <ButtonGroupItem value="viewer">{t('成员', 'Member')}</ButtonGroupItem>
                  <ButtonGroupItem value="editor">{t('编辑', 'Editor')}</ButtonGroupItem>
                  <ButtonGroupItem value="admin">{t('管理员', 'Admin')}</ButtonGroupItem>
                </ButtonGroup>
              </FormField>
              <div className="leaf-component-scene__remember">
                <Checkbox
                  checked={sendCopy}
                  onChange={(event) => setSendCopy(event.target.checked)}
                >
                  {t('同时抄送给自己', 'Send a copy to me')}
                </Checkbox>
                <AvatarGroup size={24}>
                  <Avatar alt={t('林小满', 'Lin Xiaoman')}>L</Avatar>
                  <Avatar alt={t('周亦舟', 'Zhou Yizhou')}>Z</Avatar>
                  <Avatar alt={t('陈予安', 'Chen Yuan')}>C</Avatar>
                </AvatarGroup>
              </div>
              <Button type="submit" variant="solid" fullWidth>
                {invited ? <Check aria-hidden="true" /> : <Send aria-hidden="true" />}
                {invited ? t('已发送邀请', 'Invitation sent') : t('发送邀请', 'Send invite')}
              </Button>
            </Form>
          </div>
        </Card>

        <Card
          title={t('操作与按钮家族', 'Buttons & actions')}
          role="region"
          aria-label={t('操作与按钮家族', 'Buttons and actions')}
        >
          <div className="leaf-component-scene__action-groups">
            <div className="leaf-component-scene__action-row">
              <Button
                variant="solid"
                size="sm"
                onClick={() => setActionHint(t('新建项目', 'Create project'))}
              >
                <Plus aria-hidden="true" />
                {t('新建', 'New')}
              </Button>
              <Button size="sm" onClick={() => setActionHint(t('导出数据', 'Export data'))}>
                <Download aria-hidden="true" />
                {t('导出', 'Export')}
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setActionHint(t('链接已就绪', 'Link ready'))}
              >
                <LinkIcon aria-hidden="true" />
                {t('分享', 'Share')}
              </Button>
              <Button
                variant="danger"
                size="sm"
                onClick={() => setActionHint(t('需要二次确认', 'Requires confirm'))}
              >
                <Trash2 aria-hidden="true" />
                {t('删除', 'Delete')}
              </Button>
            </div>
            <div className="leaf-component-scene__action-toolbar">
              <ButtonGroup
                size="sm"
                value={alignment}
                onValueChange={(next) => {
                  if (typeof next === 'string') setAlignment(next);
                }}
                aria-label={t('对齐方式', 'Text alignment')}
              >
                <ButtonGroupItem value="left" aria-label={t('左对齐', 'Align left')}>
                  <AlignLeft aria-hidden="true" />
                </ButtonGroupItem>
                <ButtonGroupItem value="center" aria-label={t('居中对齐', 'Align center')}>
                  <AlignCenter aria-hidden="true" />
                </ButtonGroupItem>
                <ButtonGroupItem value="right" aria-label={t('右对齐', 'Align right')}>
                  <AlignRight aria-hidden="true" />
                </ButtonGroupItem>
              </ButtonGroup>
              <div className="leaf-component-scene__tag-row">
                <Tag color="success" size="sm">
                  {t('就绪', 'Ready')}
                </Tag>
                <Tag color="info" size="sm">
                  v0.24
                </Tag>
              </div>
              <LinkButton size="sm" onClick={() => setActionHint(null)}>
                {actionHint ?? t('重置状态', 'Reset')}
              </LinkButton>
            </div>
          </div>
        </Card>
      </div>

      <div className="leaf-component-scene__column">
        <Card
          title={t('团队脉搏', 'Team pulse')}
          extra={
            <Tabs
              type="segmented"
              size="sm"
              aria-label={t('统计周期', 'Reporting period')}
              activeKey={period}
              onChange={(key) => setPeriod(key as 'week' | 'month' | 'quarter')}
              items={[
                { key: 'week', label: '7D' },
                { key: 'month', label: '30D' },
                { key: 'quarter', label: '90D' },
              ]}
            />
          }
        >
          <div className="leaf-component-scene__pulse">
            <div className="leaf-component-scene__stats">
              <div className="leaf-component-scene__stat">
                <span className="leaf-component-scene__stat-label">
                  {t('完成任务', 'Tasks completed')}
                </span>
                <span className="leaf-component-scene__stat-value">
                  {metricsByPeriod.completed.toLocaleString()}
                </span>
              </div>
              <div className="leaf-component-scene__stat">
                <span className="leaf-component-scene__stat-label">
                  {t('准时率', 'On-time rate')}
                </span>
                <span className="leaf-component-scene__stat-value">{metricsByPeriod.rate}%</span>
              </div>
            </div>
            <div className="leaf-component-scene__progress">
              <div className="leaf-component-scene__progress-label">
                <span>{t('周期目标', 'Period target')}</span>
                <span>{metricsByPeriod.goal}%</span>
              </div>
              <Progress
                percent={metricsByPeriod.goal}
                showInfo={false}
                active={false}
                aria-label={t('目标完成度', 'Target completion')}
              />
            </div>
            <div className="leaf-component-scene__activity">
              <div className="leaf-component-scene__activity-row">
                <Avatar size="sm" alt={t('周亦舟', 'Zhou Yizhou')}>
                  Z
                </Avatar>
                <div>
                  <span>{t('周亦舟完成了导航组件评审', 'Yizhou reviewed navigation tokens')}</span>
                  <small>{t('设计 · 12 分钟前', 'Design · 12 minutes ago')}</small>
                </div>
              </div>
              <div className="leaf-component-scene__activity-row">
                <Avatar size="sm" alt={t('陈予安', 'Chen Yuan')}>
                  C
                </Avatar>
                <div>
                  <span>{t('陈予安合并了无障碍修复', 'Yuan merged accessibility fixes')}</span>
                  <small>{t('研发 · 1 小时前', 'Engineering · 1 hour ago')}</small>
                </div>
              </div>
            </div>
          </div>
        </Card>

        <Card title={t('偏好与策略配置', 'Preferences & policy')}>
          <div className="leaf-component-scene__preferences">
            <div className="leaf-component-scene__notifications">
              <div className="leaf-component-scene__notification">
                <label htmlFor={`${id}-updates`}>
                  <span>{t('实时变更通知', 'Live status alerts')}</span>
                  <small>
                    {t('关键构建与评审状态变更时提醒', 'Notify on key build and review events')}
                  </small>
                </label>
                <Switch
                  id={`${id}-updates`}
                  checked={notifyState.updates}
                  onChange={(event) =>
                    setNotifyState((current) => ({ ...current, updates: event.target.checked }))
                  }
                />
              </div>
              <div className="leaf-component-scene__notification">
                <label htmlFor={`${id}-digest`}>
                  <span>{t('每周摘要报告', 'Weekly digest summary')}</span>
                  <small>{t('周一上午发送团队进度概览', 'Delivered every Monday morning')}</small>
                </label>
                <Switch
                  id={`${id}-digest`}
                  checked={notifyState.digest}
                  onChange={(event) =>
                    setNotifyState((current) => ({ ...current, digest: event.target.checked }))
                  }
                />
              </div>
            </div>
            <div className="leaf-component-scene__collapse">
              <Collapse
                variant="default"
                indicator="plus"
                size="sm"
                defaultActiveKey={['security']}
                aria-label={t('空间安全与归档策略', 'Workspace security and archive policies')}
                items={[
                  {
                    key: 'security',
                    icon: <KeyRound size={15} aria-hidden="true" />,
                    label: t('双因素身份验证', 'Two-factor authentication'),
                    description: t('所有管理者账号默认启用', 'Enforced for all workspace admins'),
                    children: t(
                      '支持安全密钥与一次性动态验证码登录。',
                      'Supports passkeys and time-based verification codes.',
                    ),
                  },
                  {
                    key: 'archive',
                    icon: <Archive size={15} aria-hidden="true" />,
                    label: t('自动归档周期', 'Auto-archive schedule'),
                    description: t(
                      '已完成事项 30 天后归档',
                      'Archives completed items after 30 days',
                    ),
                    children: t(
                      '归档记录仍可通过全局搜索快速检索。',
                      'Archived records remain searchable anytime.',
                    ),
                  },
                ]}
              />
            </div>
          </div>
        </Card>
      </div>

      <div className="leaf-component-scene__column leaf-component-scene__column--plans">
        <RadioGroup
          aria-label={t('工作空间方案', 'Workspace plan')}
          direction="vertical"
          render={({ indicator, label, description, extra, icon }) => (
            <>
              {icon}
              <span>
                {label}
                <br />
                <small>{description}</small>
              </span>
              {extra}
              {indicator}
            </>
          )}
          value={plan}
          onChange={(event) => setPlan(event.target.value)}
          options={[
            {
              value: 'starter',
              label: t('个人版', 'Starter'),
              description: t('为独立项目留一点空间', 'Room for independent projects'),
              icon: <Sprout size={20} />,
              extra: <span className="leaf-component-scene__price">{t('免费', 'Free')}</span>,
            },
            {
              value: 'team',
              label: t('团队版', 'Team'),
              description: t('与最多 20 位成员一起协作', 'Collaborate with up to 20 members'),
              icon: <UsersRound size={20} />,
              extra: (
                <span className="leaf-component-scene__price">{t('¥99 / 月', '$15 / mo')}</span>
              ),
            },
            {
              value: 'business',
              label: t('企业版', 'Business'),
              description: t('单点登录与完整审计日志', 'Single sign-on and audit logs'),
              icon: <ShieldCheck size={20} />,
              extra: (
                <span className="leaf-component-scene__price">{t('联系我们', 'Contact us')}</span>
              ),
            },
          ]}
        />

        <Card
          className="leaf-component-scene__tasks-card"
          title={t('发布检查清单', 'Release checklist')}
        >
          <div className="leaf-component-scene__tasks">
            <Tabs
              type="line"
              size="sm"
              aria-label={t('任务筛选', 'Task filter')}
              activeKey={taskTab}
              onChange={(key) => setTaskTab(key as 'all' | 'open' | 'done')}
              items={[
                {
                  key: 'all',
                  icon: <ListTodo aria-hidden="true" />,
                  label: t('全部', 'All'),
                  count: tasks.length,
                },
                {
                  key: 'open',
                  icon: <Clock3 aria-hidden="true" />,
                  label: t('待办', 'Open'),
                  count: openCount,
                },
                {
                  key: 'done',
                  icon: <CheckCircle2 aria-hidden="true" />,
                  label: t('已完成', 'Done'),
                  count: doneCount,
                },
              ]}
            />
            <ul className="leaf-component-scene__task-list">
              {visibleTasks.map((task) => (
                <li key={task.id} className="leaf-component-scene__task-item">
                  <Checkbox
                    checked={task.done}
                    onChange={(event) =>
                      setTasks((current) =>
                        current.map((item) =>
                          item.id === task.id ? { ...item, done: event.target.checked } : item,
                        ),
                      )
                    }
                  >
                    <span className={task.done ? 'leaf-component-scene__task-done' : undefined}>
                      {t(task.zh, task.en)}
                    </span>
                  </Checkbox>
                </li>
              ))}
            </ul>
          </div>
        </Card>
      </div>
    </section>
  );
}
