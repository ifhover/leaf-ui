import { execFileSync } from 'node:child_process';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { pluginSass } from '@rsbuild/plugin-sass';
import { defineConfig } from '@rspress/core';
import tailwindcss from '@tailwindcss/postcss';
import { rehypeApiTypes } from './scripts/api-type-display.mjs';
import { remarkComponentDocument } from './scripts/component-document.mjs';
import { remarkExampleSource } from './scripts/example-source.mjs';

const directory = path.dirname(fileURLToPath(import.meta.url));

const guideSidebar = [
  {
    text: '开始使用',
    items: [
      { text: '认识 Leaf UI', link: '/guide/introduction' },
      { text: '安装&快速开始', link: '/guide/getting-started' },
      { text: '颜色', link: '/guide/colors' },
      { text: '服务端渲染', tag: 'SSR', link: '/guide/ssr' },
      { text: 'AI 与 Skills', link: '/guide/ai' },
      { text: '浏览器兼容性', link: '/guide/compatibility' },
    ],
  },
  {
    text: '外观与语言',
    items: [
      { text: '定制主题', link: '/guide/theming' },
      { text: 'Tailwind CSS', link: '/guide/tailwindcss' },
      { text: '切换语言', link: '/guide/internationalization' },
      { text: '界面设计与组合', link: '/guide/design-standards' },
    ],
  },
];

const componentSidebar = [
  {
    text: '组件',
    items: [
      { text: '组件总览', link: '/components/' },
      { text: '使用图标', link: '/components/icons' },
    ],
  },
  {
    text: '通用',
    items: [
      { text: 'ConfigProvider', tag: '全局配置,配置', link: '/components/config-provider' },
      { text: 'Typography', tag: '排版', link: '/components/typography' },
      { text: 'Button', tag: '按钮', link: '/components/button' },
      { text: 'ButtonGroup', tag: '按钮组', link: '/components/button-group' },
      { text: 'LinkButton', tag: '链接按钮', link: '/components/link-button' },
      { text: 'Divider', tag: '分割线', link: '/components/divider' },
    ],
  },
  {
    text: '布局',
    items: [
      { text: 'Splitter', tag: '分割面板', link: '/components/splitter' },
      { text: 'Layout', tag: '布局', link: '/components/layout' },
      { text: 'Grid', tag: '栅格', link: '/components/grid' },
      { text: 'Flex', tag: '弹性布局', link: '/components/flex' },
      { text: 'Space', tag: '间距', link: '/components/space' },
      { text: 'ScrollArea', tag: '滚动区域', link: '/components/scroll-area' },
      { text: 'Scrollbar', tag: '滚动条', link: '/components/scrollbar' },
      { text: 'Masonry', tag: '瀑布流', link: '/components/masonry' },
    ],
  },
  {
    text: '导航',
    items: [
      { text: 'FloatButton', tag: '悬浮按钮', link: '/components/float-button' },
      { text: 'Anchor', tag: '锚点与固钉', link: '/components/anchor' },
      { text: 'Menu', tag: '菜单', link: '/components/menu' },
      { text: 'BackTop', tag: '回到顶部', link: '/components/back-top' },
      { text: 'Steps', tag: '步骤条', link: '/components/steps' },
      { text: 'Breadcrumb', tag: '面包屑', link: '/components/breadcrumb' },
      { text: 'Pagination', tag: '分页', link: '/components/pagination' },
      { text: 'Tabs', tag: '标签页', link: '/components/tabs' },
    ],
  },
  {
    text: '数据展示',
    items: [
      { text: 'Statistic', tag: '统计数值', link: '/components/statistic' },
      { text: 'Table', tag: '表格', link: '/components/table' },
      { text: 'Descriptions', tag: '描述列表', link: '/components/descriptions' },
      { text: 'QRCode', tag: '二维码', link: '/components/qr-code' },
      { text: 'Timeline', tag: '时间线', link: '/components/timeline' },
      { text: 'VirtualList', tag: '虚拟列表', link: '/components/virtual-list' },
      { text: 'InfiniteScroll', tag: '无限滚动', link: '/components/infinite-scroll' },
      { text: 'Tag', tag: '标签', link: '/components/tag' },
      { text: 'Badge', tag: '角标', link: '/components/badge' },
      { text: 'AvatarGroup', tag: '头像组', link: '/components/avatar' },
      { text: 'Card', tag: '卡片', link: '/components/card' },
      { text: 'Collapse', tag: '折叠面板', link: '/components/collapse' },
      { text: 'Tree', tag: '树', link: '/components/tree' },
    ],
  },
  {
    text: '媒体',
    items: [
      { text: 'Carousel', tag: '轮播', link: '/components/carousel' },
      { text: 'useImagePreview', tag: '图片预览', link: '/components/image' },
      { text: 'FileList', tag: '文件列表', link: '/components/file-list' },
    ],
  },
  {
    text: '数据录入',
    items: [
      { text: 'Mentions', tag: '提及', link: '/components/mentions' },
      { text: 'Upload', tag: '文件上传', link: '/components/upload' },
      { text: 'Transfer', tag: '穿梭框', link: '/components/transfer' },
      { text: 'InputOTP', tag: '验证码输入', link: '/components/input-otp' },
      { text: 'InputMask', tag: '格式输入', link: '/components/input-mask' },
      { text: 'Input', tag: '输入框', link: '/components/input' },
      { text: 'InputNumber', tag: '数字输入框', link: '/components/input-number' },
      { text: 'Textarea', tag: '文本域', link: '/components/textarea' },
      { text: 'Checkbox', tag: '复选框', link: '/components/checkbox' },
      { text: 'Radio', tag: '单选框', link: '/components/radio' },
      { text: 'Switch', tag: '开关', link: '/components/switch' },
      { text: 'Slider', tag: '滑动输入条', link: '/components/slider' },
      { text: 'Rate', tag: '评分', link: '/components/rate' },
      { text: 'Select', tag: '选择器', link: '/components/select' },
      { text: 'AutoComplete', tag: '自动完成', link: '/components/auto-complete' },
      { text: 'Cascader', tag: '级联选择', link: '/components/cascader' },
      { text: 'TreeSelect', tag: '树选择器', link: '/components/tree-select' },
      { text: 'ColorPicker', tag: '颜色选择器', link: '/components/color-picker' },
      { text: 'Form', tag: '表单', link: '/components/form' },
    ],
  },
  {
    text: '日期与时间',
    items: [
      { text: 'DatePicker', tag: '日期选择器', link: '/components/date-picker' },
      { text: 'DateRangePicker', tag: '日期区间选择器', link: '/components/date-range-picker' },
      { text: 'Calendar', tag: '日历', link: '/components/calendar' },
    ],
  },
  {
    text: '反馈与交互',
    items: [
      { text: 'Tour', tag: '引导', link: '/components/tour' },
      { text: 'Notification', tag: '通知提醒', link: '/components/notification' },
      { text: 'Popconfirm', tag: '气泡确认', link: '/components/popconfirm' },
      { text: 'ErrorBoundary', tag: '错误边界', link: '/components/error-boundary' },
      { text: 'LoadingBar', tag: '顶部加载条', link: '/components/loading-bar' },
      { text: 'Dropdown', tag: '下拉菜单', link: '/components/dropdown' },
      { text: 'Modal', tag: '弹窗', link: '/components/modal' },
      { text: 'Drawer', tag: '抽屉', link: '/components/drawer' },
      { text: 'Confirm', tag: '确认框', link: '/components/confirm' },
      { text: 'Alert', tag: '警告提示', link: '/components/alert' },
      { text: 'Result', tag: '结果', link: '/components/result' },
      { text: 'Message', tag: '消息提示', link: '/components/message' },
      { text: 'Loading', tag: '加载', link: '/components/loading' },
      { text: 'Skeleton', tag: '骨架屏', link: '/components/skeleton' },
      { text: 'Progress', tag: '进度条', link: '/components/progress' },
      { text: 'Tooltip', tag: '文字提示', link: '/components/tooltip' },
      { text: 'Popover', tag: '气泡卡片', link: '/components/popover' },
    ],
  },
];

const apiSidebar = [
  {
    text: 'API 参考',
    items: [{ text: '参考总览', link: '/api/' }],
  },
  {
    text: '全局配置',
    items: [
      { text: 'LeafComponentDefaults', link: '/api/component-defaults' },
      { text: 'LeafThemeTokens', link: '/api/theme-tokens' },
      { text: 'PopupOptions', link: '/api/popup-options' },
      { text: '翻译资源', link: '/api/translations' },
    ],
  },
];

const englishLabels: Record<string, string> = {
  'API 参考': 'API reference',
  参考总览: 'Overview',
  翻译资源: 'Translation resources',
  全局配置: 'Configuration',
  浏览器兼容性: 'Browser compatibility',
  界面设计与组合: 'Interface design & composition',
  开始使用: 'Getting started',
  '认识 Leaf UI': 'Introduction',
  '安装&快速开始': 'Installation & quick start',
  颜色: 'Colors',
  服务端渲染: 'Server-side rendering',
  'AI 与 Skills': 'AI & Skills',
  外观与语言: 'Appearance & language',
  定制主题: 'Theming',
  切换语言: 'Switch languages',
  使用图标: 'Icons',
  组件: 'Components',
  组件总览: 'Overview',
  布局: 'Layout',
  媒体: 'Media',
  通用: 'General',
  导航: 'Navigation',
  数据展示: 'Data display',
  数据录入: 'Data entry',
  日期与时间: 'Date and time',
  反馈与交互: 'Feedback',
  配置: 'Configuration',
};
const englishSidebarTags: Record<string, string> = {
  '/guide/ssr': 'SSR',
  '/components/config-provider': 'Config',
};
const englishSidebar = (
  items: typeof guideSidebar | typeof componentSidebar | typeof apiSidebar,
): typeof items =>
  items.map((item) => ({
    ...item,
    text: englishLabels[item.text] ?? item.text,
    items: item.items.map((child) => ({
      ...child,
      text: englishLabels[child.text] ?? child.text,
      tag: englishSidebarTags[child.link],
    })),
  }));

export default defineConfig({
  base: process.env.LEAF_DOCS_BASE || '/',
  siteOrigin: 'https://ifhover.github.io',
  llms: true,
  plugins: [
    {
      name: 'leaf-ui-ai-docs',
      afterBuild(config, isProd) {
        if (!isProd) return;
        execFileSync(
          process.execPath,
          [
            path.join(directory, 'scripts/export-ai-docs.mjs'),
            path.resolve(directory, '../..'),
            path.resolve(directory, config.outDir ?? 'doc_build'),
          ],
          { stdio: 'inherit' },
        );
      },
    },
  ],
  root: path.join(directory, 'docs'),
  themeDir: path.join(directory, 'theme'),
  title: 'Leaf UI',
  description: '安静、一致、易读的 React 组件库。统一的基础组件与表单，让内容成为界面的主角。',
  lang: 'zh',
  locales: [
    { lang: 'zh', label: '简体中文' },
    {
      lang: 'en',
      label: 'English',
      description: 'Quiet, consistent and readable React components.',
    },
  ],
  icon: '/leaf.svg',
  logo: '/leaf.svg',
  logoText: 'Leaf UI',
  outDir: 'doc_build',
  mediumZoom: { selector: '.rspress-doc img:not([data-no-zoom])' },
  markdown: {
    link: { checkDeadLinks: true },
    remarkPlugins: [remarkComponentDocument, remarkExampleSource],
    rehypePlugins: [rehypeApiTypes],
  },
  themeConfig: {
    llmsUI: { placement: 'outline', viewOptions: ['markdownLink'] },
    darkMode: 'light',
    locales: [
      {
        lang: 'zh',
        label: '简体中文',
        sidebar: { '/guide/': guideSidebar, '/components/': componentSidebar, '/api/': apiSidebar },
      },
      {
        lang: 'en',
        label: 'English',
        nav: [
          { text: 'Guide', link: '/guide/introduction', activeMatch: '^/en/guide/' },
          { text: 'Components', link: '/components/', activeMatch: '^/en/components/' },
          { text: 'API', link: '/api/', activeMatch: '^/en/api/' },
          { text: 'Changelog', link: '/changelog', activeMatch: '^/en/changelog' },
        ],
        sidebar: {
          '/en/guide/': englishSidebar(guideSidebar),
          '/en/components/': englishSidebar(componentSidebar),
          '/en/api/': englishSidebar(apiSidebar),
        },
      },
    ],
    nav: [
      { text: '指南', link: '/guide/introduction', activeMatch: '^/guide/' },
      { text: '组件', link: '/components/', activeMatch: '^/components/' },
      { text: 'API', link: '/api/', activeMatch: '^/api/' },
      { text: '更新记录', link: '/changelog', activeMatch: '^/changelog' },
    ],
    sidebar: { '/guide/': guideSidebar, '/components/': componentSidebar, '/api/': apiSidebar },
    socialLinks: [{ icon: 'github', mode: 'link', content: 'https://github.com/ifhover/leaf-ui' }],
  },
  builderConfig: {
    source: {
      define: {
        __LEAF_DOCS_SITE_BASE__: JSON.stringify(
          process.env.LEAF_DOCS_SITE_BASE || process.env.LEAF_DOCS_BASE || '/',
        ),
      },
    },
    plugins: [pluginSass()],
    tools: {
      postcss: {
        postcssOptions: {
          plugins: [tailwindcss()],
        },
      },
    },
    resolve: {
      alias: {
        '@ifhover/leaf-ui/table$': path.resolve(
          directory,
          '../../packages/react/src/table/index.ts',
        ),
        '@ifhover/leaf-ui$': path.resolve(directory, '../../packages/react/src/index.ts'),
        '@ifhover/leaf-ui/styles.css$': path.resolve(
          directory,
          '../../packages/react/src/styles/index.scss',
        ),
        '@ifhover/leaf-ui/fonts.css$': createRequire(import.meta.url).resolve(
          '@fontsource-variable/noto-sans-sc/index.css',
          { paths: [path.resolve(directory, '../../packages/react')] },
        ),
      },
    },
  },
});
