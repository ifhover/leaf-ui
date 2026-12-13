import { execFileSync } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rspress/core';

const directory = path.dirname(fileURLToPath(import.meta.url));
const mobileBase = process.env.LEAF_MOBILE_DOCS_BASE || '/';
const resolvedPcDocsUrl =
  process.env.LEAF_PC_DOCS_URL ||
  (mobileBase.endsWith('/mobile/')
    ? mobileBase.slice(0, -'mobile/'.length) || '/'
    : 'https://ifhover.github.io/leaf-ui/');

// 侧边栏各分组线性图标（统一 16×16 线宽 1.8）
const SIDEBAR_ICONS = {
  guide:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"/></svg>',
  basic:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M21 8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16Z"/><path d="m3.3 7 8.7 5 8.7-5"/><path d="M12 22V12"/></svg>',
  navigation:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76"/></svg>',
  feedback:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="m12.83 2.18a2 2 0 0 0-1.66 0L2.6 6.08a1 1 0 0 0 0 1.83l8.58 3.91a2 2 0 0 0 1.66 0l8.58-3.9a1 1 0 0 0 0-1.83Z"/><path d="m22 12.65-9.17 4.16a2 2 0 0 1-1.66 0L2 12.65"/><path d="m22 17.65-9.17 4.16a2 2 0 0 1-1.66 0L2 17.65"/></svg>',
  form: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="21" x2="14" y1="4" y2="4"/><line x1="10" x2="3" y1="4" y2="4"/><line x1="21" x2="12" y1="12" y2="12"/><line x1="8" x2="3" y1="12" y2="12"/><line x1="21" x2="16" y1="20" y2="20"/><line x1="12" x2="3" y1="20" y2="20"/><line x1="14" x2="14" y1="2" y2="6"/><line x1="8" x2="8" y1="10" y2="14"/><line x1="16" x2="16" y1="18" y2="22"/></svg>',
  list: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><line x1="8" x2="21" y1="6" y2="6"/><line x1="8" x2="21" y1="12" y2="12"/><line x1="8" x2="21" y1="18" y2="18"/><line x1="3" x2="3.01" y1="6" y2="6"/><line x1="3" x2="3.01" y1="12" y2="12"/><line x1="3" x2="3.01" y1="18" y2="18"/></svg>',
  templates:
    '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect width="7" height="9" x="3" y="3" rx="1"/><rect width="7" height="5" x="14" y="3" rx="1"/><rect width="7" height="9" x="14" y="12" rx="1"/><rect width="7" height="5" x="3" y="16" rx="1"/></svg>',
} as const;

export default defineConfig({
  base: mobileBase,
  siteOrigin: 'https://ifhover.github.io',
  llms: true,
  plugins: [
    {
      name: 'leaf-ui-mobile-ai-docs',
      afterBuild(config, isProd) {
        if (!isProd) return;
        execFileSync(
          process.execPath,
          [
            path.join(directory, 'scripts/export-mobile-ai-docs.mjs'),
            '--output',
            path.resolve(directory, config.outDir ?? 'doc_build'),
          ],
          {
            stdio: 'inherit',
            env: {
              ...process.env,
              LEAF_MOBILE_DOCS_BASE: mobileBase,
            },
          },
        );
      },
    },
  ],
  root: path.join(directory, 'docs'),
  themeDir: path.join(directory, 'theme'),
  title: 'Leaf UI Mobile',
  description: '轻量、触控优先且搭载渐进高斯模糊遮罩的 React 移动端组件库。',
  lang: 'zh',
  icon: '/leaf.svg',
  logo: '/leaf.svg',
  logoText: 'Leaf UI Mobile',
  outDir: 'doc_build',
  markdown: {
    link: { checkDeadLinks: true },
  },
  themeConfig: {
    darkMode: true,
    nav: [
      { text: '组件', link: '/', activeMatch: '^/(?:$|index(?:\\.html)?$|guide/|components/)' },
      { text: '模板', link: '/templates/settings', activeMatch: '^/templates/' },
    ],
    sidebar: {
      '/': [
        {
          text: '开发指南',
          icon: SIDEBAR_ICONS.guide,
          items: [
            { text: '介绍', link: '/' },
            { text: '快速上手', link: '/guide/getting-started' },
            { text: '主题与颜色', link: '/guide/theming' },
            { text: '界面设计与规范', link: '/guide/design-standards' },
            { text: 'AI 与 Skills', link: '/guide/ai' },
          ],
        },
        {
          text: '基础组件',
          icon: SIDEBAR_ICONS.basic,
          items: [
            { text: 'Button 按钮', link: '/components/button' },
            { text: 'Tag 标签', link: '/components/tag' },
            { text: 'Avatar 头像', link: '/components/avatar' },
          ],
        },
        {
          text: '导航组件',
          icon: SIDEBAR_ICONS.navigation,
          items: [
            { text: 'NavBar 导航栏', link: '/components/nav-bar' },
            { text: 'Tabs 标签页', link: '/components/tabs' },
            { text: 'Segmented 分段控制器', link: '/components/segmented' },
            { text: 'Steps 步骤条', link: '/components/steps' },
            { text: 'TabBar 底部导航栏', link: '/components/tab-bar' },
            { text: 'ActionBar 底部操作栏', link: '/components/action-bar' },
          ],
        },
        {
          text: '浮层与反馈',
          icon: SIDEBAR_ICONS.feedback,
          items: [
            { text: 'Popup 浮层', link: '/components/popup' },
            { text: 'Toast 轻提示', link: '/components/toast' },
            { text: 'Confirm 确认弹窗', link: '/components/confirm' },
            { text: 'ActionSheet 动作面板', link: '/components/action-sheet' },
            { text: 'NoticeBar 通知提示条', link: '/components/notice-bar' },
            { text: 'SpinLoading 加载指示器', link: '/components/spin-loading' },
            { text: 'Skeleton 骨架屏', link: '/components/skeleton' },
            { text: 'Collapse 折叠面板', link: '/components/collapse' },
            { text: 'Result 结果状态', link: '/components/result' },
            { text: 'ImagePreview 图片预览', link: '/components/image-preview' },
          ],
        },
        {
          text: '表单与选择器',
          icon: SIDEBAR_ICONS.form,
          items: [
            { text: 'Form 表单', link: '/components/form' },
            { text: 'Input 输入框', link: '/components/input' },
            { text: 'TextArea 多行文本框', link: '/components/text-area' },
            { text: 'Switch 开关', link: '/components/switch' },
            { text: 'Checkbox 复选框', link: '/components/checkbox' },
            { text: 'CheckList 列表勾选', link: '/components/check-list' },
            { text: 'Selector 选择标签组', link: '/components/selector' },
            { text: 'SearchBar 搜索栏', link: '/components/search-bar' },
            { text: 'ImageUploader 图片上传', link: '/components/image-uploader' },
            { text: 'Picker 滚轮选择器', link: '/components/picker' },
            { text: 'DatePicker 日期选择器', link: '/components/date-picker' },
            { text: 'Calendar 日历', link: '/components/calendar' },
          ],
        },
        {
          text: '列表交互',
          icon: SIDEBAR_ICONS.list,
          items: [
            { text: 'PullToRefresh 下拉刷新', link: '/components/pull-to-refresh' },
            { text: 'InfiniteScroll 触底加载', link: '/components/infinite-scroll' },
            { text: 'FilterBar 筛选栏', link: '/components/filter-bar' },
          ],
        },
      ],
      '/templates/': [
        {
          text: '页面模板',
          icon: SIDEBAR_ICONS.templates,
          items: [
            { text: '账户与系统设置', link: '/templates/settings' },
            { text: '发现与资讯流', link: '/templates/feed' },
            { text: '多维筛选列表', link: '/templates/filter-list' },
            { text: '个人主页与相册', link: '/templates/profile' },
            { text: '差旅与日程预约', link: '/templates/booking' },
            { text: '工单与问题反馈', link: '/templates/feedback' },
          ],
        },
      ],
    },
    socialLinks: [{ icon: 'github', mode: 'link', content: 'https://github.com/ifhover/leaf-ui' }],
  },
  builderConfig: {
    source: {
      define: {
        __LEAF_PC_DOCS_URL__: JSON.stringify(resolvedPcDocsUrl),
      },
    },
    server: {
      host: '0.0.0.0',
    },
    plugins: [pluginSass()],
    resolve: {
      alias: {
        '@ifhover/leaf-ui-mobile$': path.resolve(directory, '../../packages/mobile/src/index.ts'),
        '@ifhover/leaf-ui-mobile/style.css$': path.resolve(
          directory,
          '../../packages/mobile/src/styles/index.scss',
        ),
      },
    },
  },
});
