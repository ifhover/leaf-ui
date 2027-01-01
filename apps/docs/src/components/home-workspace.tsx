import {
  Avatar,
  AvatarGroup,
  Badge,
  Breadcrumb,
  Button,
  Card,
  Checkbox,
  DataCard,
  Dropdown,
  Form,
  FormField,
  Input,
  LinkButton,
  Menu,
  Modal,
  Popover,
  Progress,
  Table,
  Tag,
} from '@ifhover/leaf-ui';
import { withBase } from '@rspress/core/runtime';
import { LineChart } from 'echarts/charts';
import { GridComponent, TooltipComponent } from 'echarts/components';
import { init, use } from 'echarts/core';
import { SVGRenderer } from 'echarts/renderers';
import {
  ArrowRight,
  Bell,
  CalendarDays,
  ChartNoAxesCombined,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleCheckBig,
  Copy,
  FolderKanban,
  House,
  Layers,
  LayoutDashboard,
  ListChecks,
  LockKeyhole,
  PanelLeft,
  PanelsTopLeft,
  PenTool,
  Plus,
  RotateCw,
  Search,
  Share,
  Smartphone,
  Target,
  UsersRound,
  Workflow,
} from 'lucide-react';
import { useEffect, useId, useRef, useState } from 'react';
import { useDocsLocale } from './i18n';

use([LineChart, GridComponent, TooltipComponent, SVGRenderer]);

const completions = [
  6, 12, 11, 9, 16, 15, 22, 10, 16, 14, 21, 15, 12, 23, 10, 16, 12, 19, 13, 23, 21, 9, 18, 14, 26,
  17, 20, 24,
];

function dateLabel(today: Date, offset: number) {
  const date = new Date(today);
  date.setDate(date.getDate() + offset);
  return [date.getMonth() + 1, date.getDate()].map((n) => String(n).padStart(2, '0')).join('/');
}

function TaskTrend({ days, today }: { days: number; today: Date }) {
  const { t } = useDocsLocale();
  const container = useRef<HTMLDivElement>(null);
  const current = t('本期', 'Current');
  const previous = t('上期', 'Previous');
  const title = t('任务完成趋势', 'Completions');

  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const chart = init(element, undefined, { renderer: 'svg' });
    const labels = Array.from({ length: days }, (_, index) => dateLabel(today, index - days + 1));
    const labelStyle = { color: 'var(--leaf-color-text-muted)', fontSize: 11 };
    const currentLine = { color: 'var(--leaf-color-primary)', width: 2.5 };
    const previousLine = { color: labelStyle.color, type: 'dashed', width: 1.5, opacity: 0.6 };
    const areaStyle = {
      opacity: 0.2,
      color: {
        type: 'linear',
        x: 0,
        y: 0,
        x2: 0,
        y2: 1,
        colorStops: [
          { offset: 0, color: 'currentColor' },
          { offset: 1, color: 'rgb(from currentColor r g b / 0)' },
        ],
      },
    };
    chart.setOption({
      animation: false,
      grid: { top: 12, right: 18, bottom: 28, left: 28 },
      tooltip: {
        trigger: 'axis',
        confine: true,
        hideDelay: 0,
        transitionDuration: 0,
        padding: [8, 12],
        extraCssText: 'border-radius: var(--leaf-radius); box-shadow: var(--leaf-shadow-md);',
        backgroundColor: 'var(--leaf-color-surface-raised)',
        borderColor: 'var(--leaf-color-border)',
        textStyle: { color: 'var(--leaf-color-text)', fontSize: 12 },
        axisPointer: { lineStyle: { color: 'var(--leaf-color-border-hover)' } },
      },
      xAxis: {
        type: 'category',
        boundaryGap: false,
        data: labels,
        axisTick: { show: false },
        axisLine: { show: false },
        axisLabel: { ...labelStyle, margin: 12, hideOverlap: true },
      },
      yAxis: {
        type: 'value',
        axisLabel: labelStyle,
        splitLine: { lineStyle: { type: 'dashed', color: 'var(--leaf-color-divider)' } },
      },
      series: [
        {
          name: current,
          type: 'line',
          data: completions.slice(-days),
          smooth: 0.36,
          showSymbol: false,
          itemStyle: { color: currentLine.color },
          lineStyle: currentLine,
          areaStyle,
          // ECharts cannot derive hover colors from CSS variables or currentColor.
          emphasis: { lineStyle: currentLine, areaStyle },
        },
        {
          name: previous,
          type: 'line',
          data: completions.slice(-days * 2, -days),
          smooth: 0.36,
          showSymbol: false,
          itemStyle: { color: previousLine.color },
          lineStyle: previousLine,
          emphasis: { lineStyle: previousLine },
        },
      ],
    });
    const observer = new ResizeObserver(() => {
      if (element.clientWidth) chart.resize();
    });
    observer.observe(element);
    return () => {
      observer.disconnect();
      chart.dispose();
    };
  }, [days, today, current, previous]);

  return (
    <Card
      title={title}
      extra={
        <div className="leaf-workspace__legend">
          <span>{current}</span>
          <span>{previous}</span>
        </div>
      }
    >
      <div
        ref={container}
        className="leaf-workspace__chart"
        role="img"
        aria-label={t(
          `近 ${days} 天每日完成任务数：${completions.slice(-days).join('、')}`,
          `Daily completions for the last ${days} days: ${completions.slice(-days).join(', ')}`,
        )}
      />
    </Card>
  );
}

function Notifications() {
  const { t } = useDocsLocale();
  const [unread, setUnread] = useState(true);
  const title = t('消息通知', 'Notifications');
  return (
    <Badge dot={unread} placement="inside">
      <Popover
        title={title}
        placement="bottom-end"
        arrow={false}
        onOpenChange={(open) => {
          if (open) setUnread(false);
        }}
        content={
          <div className="leaf-workspace__messages">
            <div>
              <Avatar size={28} src={withBase('/media/avatar-ning.webp')} alt="" />
              {t('陈宁提交了移动端设计稿', 'Ning shared the mobile designs')}
            </div>
            <div>
              <Avatar size={28} src={withBase('/media/avatar-an.webp')} alt="" />
              {t('安然邀请你参加官网评审', 'An invited you to the site review')}
            </div>
          </div>
        }
      >
        <Button
          variant="ghost"
          size="icon"
          aria-label={unread ? t('消息通知，有未读消息', 'Notifications, unread') : title}
        >
          <Bell aria-hidden="true" />
        </Button>
      </Popover>
    </Badge>
  );
}

function NewTask({ onCreate }: { onCreate: (title: string, time: string) => void }) {
  const { t } = useDocsLocale();
  const [open, setOpen] = useState(false);
  const formId = useId();
  const label = t('新建任务', 'New task');
  return (
    <>
      <Button size="sm" variant="solid" onClick={() => setOpen(true)}>
        <Plus aria-hidden="true" />
        {label}
      </Button>
      <Modal
        size="mini"
        open={open}
        title={label}
        onClose={() => setOpen(false)}
        confirmText={t('创建', 'Create')}
        confirmButtonProps={{ type: 'submit', form: formId }}
      >
        <Form
          id={formId}
          layout="vertical"
          onSubmit={(event) => {
            event.preventDefault();
            const fields = new FormData(event.currentTarget);
            onCreate(String(fields.get('title')).trim(), String(fields.get('time')));
            event.currentTarget.reset();
            setOpen(false);
          }}
        >
          <FormField label={t('任务名称', 'Task name')} required>
            <Input name="title" required pattern=".*\S.*" maxLength={48} />
          </FormField>
          <FormField label={t('今日截止时间', 'Due today at')} required>
            <Input type="time" name="time" required defaultValue="17:00" />
          </FormField>
        </Form>
      </Modal>
    </>
  );
}

function Metrics({ days }: { days: number }) {
  const { t } = useDocsLocale();
  const total = (start: number, end?: number) =>
    completions.slice(start, end).reduce((sum, n) => sum + n, 0);
  const metrics = [
    {
      title: t('活跃项目', 'Active projects'),
      icon: <FolderKanban />,
      color: 'primary',
      value: days === 7 ? 24 : 32,
      previous: days === 7 ? 21 : 28,
    },
    {
      title: t('已完成任务', 'Tasks completed'),
      icon: <CircleCheckBig />,
      color: 'success',
      value: total(-days),
      previous: total(-days * 2, -days),
    },
    {
      title: t('准时交付率', 'On-time delivery'),
      icon: <Target />,
      color: 'warning',
      value: days === 7 ? 96.4 : 94.8,
      previous: days === 7 ? 98.2 : 93.1,
      suffix: '%',
    },
  ] as const;
  return (
    <div className="leaf-workspace__metrics">
      {metrics.map((metric) => {
        const suffix = 'suffix' in metric ? metric.suffix : '';
        return (
          <DataCard
            key={metric.title}
            title={metric.title}
            icon={metric.icon}
            iconColor={metric.color}
            value={metric.value + suffix}
            valueDescription={t('上期 ', 'Previous: ') + metric.previous + suffix}
            change={Number(((metric.value / metric.previous - 1) * 100).toFixed(1))}
          />
        );
      })}
    </div>
  );
}

function useProjectDirectory() {
  const { t } = useDocsLocale();
  const members = [
    { id: 'lin', name: t('林小满', 'Lin Xiaoman'), role: t('设计负责人', 'Design lead') },
    { id: 'ning', name: t('陈宁', 'Chen Ning'), role: t('产品经理', 'Product manager') },
    { id: 'an', name: t('安然', 'An Ran'), role: t('前端工程师', 'Frontend engineer') },
    { id: 'yue', name: t('苏悦', 'Su Yue'), role: t('交互设计师', 'Interaction designer') },
    { id: 'sky', name: t('周亦舟', 'Zhou Yizhou'), role: t('开发工程师', 'Developer') },
    { id: 'sakura', name: t('许言', 'Xu Yan'), role: t('插画师', 'Illustrator') },
  ] as const;
  const [lin, ning, an, yue, zhou, xu] = members;
  const active = { key: 'active', label: t('进行中', 'In progress'), color: 'info' };
  const review = { key: 'review', label: t('待评审', 'In review'), color: 'warning' };
  const done = { key: 'done', label: t('已完成', 'Completed'), color: 'success' };
  const statuses = [active, review, done];
  const projects = [
    {
      name: t('品牌官网改版', 'Brand site refresh'),
      icon: PanelsTopLeft,
      status: active,
      percent: 72,
      due: 5,
      team: [lin, ning, an],
    },
    {
      name: t('移动端 2.0', 'Mobile app 2.0'),
      icon: Smartphone,
      status: review,
      percent: 90,
      due: 2,
      team: [yue, an, zhou, ning],
    },
    {
      name: t('设计系统升级', 'Design system'),
      icon: Layers,
      status: active,
      percent: 45,
      due: 12,
      team: [xu, lin, yue],
    },
    {
      name: t('运营数据看板', 'Analytics dashboard'),
      icon: ChartNoAxesCombined,
      status: done,
      percent: 100,
      due: -1,
      team: [ning, zhou],
    },
    {
      name: t('产品插画集', 'Product illustrations'),
      icon: PenTool,
      status: review,
      percent: 85,
      due: 3,
      team: [xu, yue],
    },
    {
      name: t('审批流程优化', 'Approval workflow'),
      icon: Workflow,
      status: active,
      percent: 60,
      due: 8,
      team: [an, ning, lin],
    },
  ];
  return { members, projects, statuses };
}

type Project = ReturnType<typeof useProjectDirectory>['projects'][number];

function ProjectList({ projects, today }: { projects: Project[]; today: Date }) {
  const { t } = useDocsLocale();
  const container = useRef<HTMLDivElement>(null);
  const [compact, setCompact] = useState(false);
  useEffect(() => {
    const element = container.current;
    if (!element) return;
    const observer = new ResizeObserver(() => {
      if (element.clientWidth) setCompact(element.clientWidth < 680);
    });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const team = (project: Project) => (
    <AvatarGroup size={26}>
      {project.team.map((member) => (
        <Avatar
          key={member.id}
          src={withBase(`/media/avatar-${member.id}.webp`)}
          alt={member.name}
        />
      ))}
    </AvatarGroup>
  );
  const status = (project: Project) => (
    <Tag size="sm" color={project.status.color}>
      {project.status.label}
    </Tag>
  );
  const progress = (project: Project) => (
    <Progress percent={project.percent} strokeWidth={5} aria-label={project.name} />
  );
  return (
    <div ref={container}>
      {compact ? (
        <ul className="leaf-workspace__projects">
          {projects.map((project) => (
            <li key={project.name}>
              <div>
                <strong>{project.name}</strong>
                {status(project)}
              </div>
              <div>
                {team(project)}
                <span>
                  {t('截止', 'Due')} {dateLabel(today, project.due)}
                </span>
              </div>
              {progress(project)}
            </li>
          ))}
        </ul>
      ) : (
        <Table
          aria-label={t('项目列表', 'Projects')}
          size="sm"
          headerSplit={false}
          data={projects}
          rowKey="name"
          columns={[
            {
              dataIndex: 'name',
              title: t('项目名称', 'Project'),
              render: (_, project) => (
                <div className="leaf-workspace__item">
                  <span className="leaf-workspace__project-icon">
                    <project.icon size={15} />
                  </span>
                  {project.name}
                </div>
              ),
            },
            { key: 'team', title: t('成员', 'Team'), render: (_, project) => team(project) },
            {
              dataIndex: 'percent',
              title: t('完成进度', 'Progress'),
              sorter: true,
              render: (_, project) => progress(project),
            },
            {
              key: 'status',
              title: t('状态', 'Status'),
              align: 'center',
              render: (_, project) => status(project),
            },
            {
              dataIndex: 'due',
              title: t('截止日期', 'Due date'),
              align: 'end',
              sorter: true,
              render: (_, project) => dateLabel(today, project.due),
            },
          ]}
        />
      )}
    </div>
  );
}

export default function WorkspaceShowcase() {
  const { t } = useDocsLocale();
  const [section, setSection] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [days, setDays] = useState(7);
  const [today] = useState(() => new Date());
  const [tasks, setTasks] = useState(() => [
    { id: 1, title: t('同步设计评审意见', 'Share design feedback'), time: '09:30', done: true },
    { id: 2, title: t('确认首页交互稿', 'Review home prototype'), time: '11:00', done: true },
    { id: 3, title: t('整理移动端适配清单', 'List mobile fixes'), time: '14:00', done: false },
    { id: 4, title: t('更新组件使用文档', 'Update component docs'), time: '16:30', done: false },
    { id: 5, title: t('准备项目周报', 'Write weekly report'), time: '18:00', done: false },
  ]);
  const completed = tasks.filter((task) => task.done).length;
  const { members, projects, statuses } = useProjectDirectory();
  const nav = [
    { key: 'overview', label: t('工作台', 'Dashboard'), icon: <LayoutDashboard size={17} /> },
    { key: 'projects', label: t('项目列表', 'Projects'), icon: <FolderKanban size={17} /> },
    {
      key: 'tasks',
      label: t('我的任务', 'My tasks'),
      icon: <ListChecks size={17} />,
      extra: <span className="leaf-workspace__count">{tasks.length - completed}</span>,
    },
    { key: 'members', label: t('团队成员', 'Members'), icon: <UsersRound size={17} /> },
  ];
  const navigate = (key: string) => {
    setSection(key);
    setQuery('');
    setMenuOpen(false);
  };
  const keyword = query.trim().toLowerCase();
  const matches = (value: string) => value.toLowerCase().includes(keyword);
  const filteredTasks = tasks.filter((task) => matches(task.title));
  const filteredMembers = members.filter((member) => matches(member.name) || matches(member.role));
  const status = statuses.find((item) => item.key === section);
  const filteredProjects = projects.filter((project) =>
    keyword
      ? matches(project.name) ||
        matches(project.status.label) ||
        project.team.some((member) => matches(member.name))
      : !status || project.status === status,
  );
  const overview = !keyword && section === 'overview';
  const page = status?.label ?? nav.find((item) => item.key === section)?.label;
  const title = keyword
    ? t('搜索结果', 'Search results')
    : overview
      ? t('团队概览', 'Team overview')
      : page;
  const menuLabel = t('工作台导航', 'Workspace navigation');
  const sidebar = (
    <>
      <Menu
        embedded
        selectedKey={keyword ? '' : section}
        onSelect={navigate}
        aria-label={menuLabel}
        items={[
          { key: 'workspace', type: 'group', label: t('工作空间', 'Workspace'), children: nav },
          {
            key: 'status',
            type: 'group',
            label: t('项目状态', 'Project status'),
            children: statuses.map(({ key, label, color }) => ({
              key,
              label,
              icon: <Badge dot color={`var(--leaf-color-${color})`} />,
            })),
          },
        ]}
      />
      <div className="leaf-workspace__user">
        <Avatar size={36} src={withBase('/media/avatar-lin.webp')} alt="" />
        <div>
          <strong>{members[0].name}</strong>
          <small>lin@leaf.studio</small>
        </div>
      </div>
    </>
  );
  const taskList = (
    <Card
      title={t('今日待办', 'Today’s tasks')}
      extra={
        <div className="leaf-workspace__completion">
          <Progress
            type="circle"
            size={18}
            strokeWidth={12}
            showInfo={false}
            percent={(completed / tasks.length) * 100}
          />
          {completed} / {tasks.length}
        </div>
      }
    >
      <div className="leaf-workspace__tasks">
        {filteredTasks.map((task) => (
          <div key={task.id} className="leaf-workspace__task">
            <Checkbox
              checked={task.done}
              onChange={() =>
                setTasks((items) =>
                  items.map((item) => (item.id === task.id ? { ...item, done: !item.done } : item)),
                )
              }
            >
              {task.done ? <s>{task.title}</s> : task.title}
            </Checkbox>
            <time>{task.time}</time>
          </div>
        ))}
      </div>
    </Card>
  );
  const showTasks = keyword ? filteredTasks.length > 0 : section === 'tasks';
  const showProjects = keyword
    ? filteredProjects.length > 0
    : overview || section === 'projects' || Boolean(status);
  const showMembers = keyword ? filteredMembers.length > 0 : section === 'members';
  const searchLabel = t('搜索项目、任务或成员', 'Search projects, tasks or people');

  const period = (n: number) => t(`最近 ${n} 天`, `Last ${n} days`);
  return (
    <section
      id="leaf-workspace"
      className="leaf-workspace"
      aria-label={t('工作台预览', 'Workspace preview')}
    >
      <div className="leaf-workspace__window-bar" aria-hidden="true">
        <div className="leaf-workspace__window-tools">
          <span className="leaf-workspace__lights">
            <span />
            <span />
            <span />
          </span>
          <PanelLeft />
          <ChevronLeft />
          <ChevronRight />
        </div>
        <div className="leaf-workspace__address">
          <LockKeyhole size={12} />
          leaf.studio
          <RotateCw size={14} />
        </div>
        <div className="leaf-workspace__window-tools">
          <Share />
          <Plus />
          <Copy />
        </div>
      </div>
      <aside className="leaf-workspace__sidebar">
        <div className="leaf-workspace__brand">
          <img src={withBase('/leaf.svg')} width={28} height={28} alt="" data-no-zoom />
          Leaf Studio
        </div>
        {sidebar}
      </aside>
      <div className="leaf-workspace__main">
        <header className="leaf-workspace__topbar">
          <div className="leaf-workspace__compact-nav">
            <Popover
              open={menuOpen}
              onOpenChange={setMenuOpen}
              placement="bottom-start"
              arrow={false}
              width={230}
              content={sidebar}
            >
              <Button variant="ghost" size="icon-sm" aria-label={menuLabel}>
                <PanelLeft aria-hidden="true" />
              </Button>
            </Popover>
          </div>
          <Input
            className="leaf-workspace__search"
            variant="muted"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            prefix={<Search size={16} />}
            allowClear
            aria-label={searchLabel}
            placeholder={t('搜索项目、任务、成员', 'Search workspace')}
          />
          <Notifications />
        </header>
        <div className="leaf-workspace__content">
          <div className="leaf-workspace__heading">
            <div>
              <Breadcrumb
                items={[
                  {
                    title: 'Leaf Studio',
                    icon: <House size={14} />,
                    href: '#leaf-workspace',
                    onClick: (event) => {
                      event.preventDefault();
                      navigate('overview');
                    },
                  },
                  { title: status ? t('项目列表', 'Projects') : t('工作空间', 'Workspace') },
                ]}
              />
              <h2>{title}</h2>
            </div>
            {!keyword && (overview || section === 'tasks') && (
              <div className="leaf-workspace__actions">
                {overview && (
                  <Dropdown
                    placement="bottom-end"
                    items={[7, 14].map((n) => ({
                      key: String(n),
                      label: period(n),
                      type: 'radio',
                      closeOnSelect: true,
                      checked: n === days,
                    }))}
                    onSelect={(key) => setDays(Number(key))}
                  >
                    <Button size="sm">
                      <CalendarDays aria-hidden="true" />
                      {period(days)}
                      <ChevronDown aria-hidden="true" />
                    </Button>
                  </Dropdown>
                )}
                <NewTask
                  onCreate={(name, time) =>
                    setTasks((items) => [
                      { id: items.length + 1, title: name, time, done: false },
                      ...items,
                    ])
                  }
                />
              </div>
            )}
          </div>
          {overview && (
            <>
              <Metrics days={days} />
              <div className="leaf-workspace__panels">
                <TaskTrend days={days} today={today} />
                {taskList}
              </div>
            </>
          )}
          {showTasks && taskList}
          {showProjects && (
            <Card
              title={
                overview
                  ? t('近期项目', 'Recent projects')
                  : keyword
                    ? t('项目列表', 'Projects')
                    : undefined
              }
              extra={
                overview ? (
                  <LinkButton size="sm" onClick={() => navigate('projects')}>
                    {t('查看全部', 'View all')}
                    <ArrowRight aria-hidden="true" />
                  </LinkButton>
                ) : undefined
              }
            >
              <ProjectList
                projects={overview ? filteredProjects.slice(0, 4) : filteredProjects}
                today={today}
              />
            </Card>
          )}
          {showMembers && (
            <Table
              variant="card"
              aria-label={t('团队成员', 'Team members')}
              data={filteredMembers}
              rowKey="id"
              columns={[
                {
                  dataIndex: 'name',
                  title: t('成员', 'Member'),
                  render: (_, member) => (
                    <div className="leaf-workspace__item">
                      <Avatar size={30} src={withBase(`/media/avatar-${member.id}.webp`)} alt="" />
                      {member.name}
                    </div>
                  ),
                },
                { dataIndex: 'role', title: t('角色', 'Role') },
              ]}
            />
          )}
          {keyword &&
            !filteredMembers.length &&
            !filteredProjects.length &&
            !filteredTasks.length && (
              <div className="leaf-workspace__empty">
                {t('没有找到匹配的内容', 'No matches found')}
                <LinkButton onClick={() => setQuery('')}>
                  {t('清空搜索', 'Clear search')}
                </LinkButton>
              </div>
            )}
        </div>
      </div>
    </section>
  );
}
