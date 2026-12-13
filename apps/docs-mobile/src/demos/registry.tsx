import type { ComponentType } from 'react';
import { ActionBarScene } from './action-bar-demo';
import { ActionSheetScene } from './action-sheet-demo';
import { AvatarScene } from './avatar-demo';
import { ButtonScene } from './button-demo';
import { CalendarScene } from './calendar-demo';
import { CheckListScene } from './check-list-demo';
import { CheckboxScene } from './checkbox-demo';
import { CollapseScene } from './collapse-demo';
import { ConfirmScene } from './confirm-demo';
import { DatePickerScene } from './date-picker-demo';
import { FilterBarScene } from './filter-bar-demo';
import { FormScene } from './form-demo';
import { ImagePreviewScene } from './image-preview-demo';
import { ImageUploaderScene } from './image-uploader-demo';
import { InfiniteScrollScene } from './infinite-scroll-demo';
import { InputScene } from './input-demo';
import { NavBarScene } from './nav-bar-demo';
import { NoticeBarScene } from './notice-bar-demo';
import { PickerScene } from './picker-demo';
import { PopupScene } from './popup-demo';
import { PullToRefreshScene } from './pull-to-refresh-demo';
import { ResultScene } from './result-demo';
import { SearchBarScene } from './search-bar-demo';
import { SegmentedScene } from './segmented-demo';
import { SelectorScene } from './selector-demo';
import { SkeletonScene } from './skeleton-demo';
import { SpinLoadingScene } from './spin-loading-demo';
import { StepsScene } from './steps-demo';
import { SwitchScene } from './switch-demo';
import { TabBarScene } from './tab-bar-demo';
import { TabsScene } from './tabs-demo';
import { TagScene } from './tag-demo';
import { TextAreaScene } from './text-area-demo';
import { ToastScene } from './toast-demo';

export type MobileComponentGroupId = 'basic' | 'navigation' | 'feedback' | 'form' | 'list';

export interface MobileComponentGroup {
  id: MobileComponentGroupId;
  label: string;
}

export const MOBILE_COMPONENT_GROUPS: MobileComponentGroup[] = [
  { id: 'basic', label: '基础组件' },
  { id: 'navigation', label: '导航组件' },
  { id: 'feedback', label: '浮层与反馈' },
  { id: 'form', label: '表单与选择器' },
  { id: 'list', label: '列表交互' },
];

export type MobileComponentId =
  | 'button'
  | 'tag'
  | 'avatar'
  | 'nav-bar'
  | 'tabs'
  | 'segmented'
  | 'steps'
  | 'tab-bar'
  | 'action-bar'
  | 'popup'
  | 'toast'
  | 'confirm'
  | 'action-sheet'
  | 'notice-bar'
  | 'spin-loading'
  | 'skeleton'
  | 'collapse'
  | 'result'
  | 'image-preview'
  | 'form'
  | 'input'
  | 'text-area'
  | 'switch'
  | 'checkbox'
  | 'check-list'
  | 'selector'
  | 'search-bar'
  | 'image-uploader'
  | 'picker'
  | 'date-picker'
  | 'calendar'
  | 'pull-to-refresh'
  | 'infinite-scroll'
  | 'filter-bar';

export interface MobileComponentEntry {
  id: MobileComponentId;
  group: MobileComponentGroupId;
  title: string;
  sceneTitle: string;
  path: string;
  Component: ComponentType;
  /** 是否将顶部示例内容与导航栏无缝衔接（用于导航栏与标签页一体吸顶场景） */
  flushTop?: boolean;
}

export const MOBILE_COMPONENTS: MobileComponentEntry[] = [
  {
    id: 'button',
    group: 'basic',
    title: 'Button 按钮',
    sceneTitle: 'Button',
    path: '/components/button',
    Component: ButtonScene,
  },
  {
    id: 'tag',
    group: 'basic',
    title: 'Tag 标签',
    sceneTitle: 'Tag',
    path: '/components/tag',
    Component: TagScene,
  },
  {
    id: 'avatar',
    group: 'basic',
    title: 'Avatar 头像',
    sceneTitle: 'Avatar',
    path: '/components/avatar',
    Component: AvatarScene,
  },
  {
    id: 'nav-bar',
    group: 'navigation',
    title: 'NavBar 导航栏',
    sceneTitle: 'NavBar',
    path: '/components/nav-bar',
    Component: NavBarScene,
  },
  {
    id: 'tabs',
    group: 'navigation',
    title: 'Tabs 标签页',
    sceneTitle: 'Tabs',
    path: '/components/tabs',
    Component: TabsScene,
  },
  {
    id: 'segmented',
    group: 'navigation',
    title: 'Segmented 分段控制器',
    sceneTitle: 'Segmented',
    path: '/components/segmented',
    Component: SegmentedScene,
  },
  {
    id: 'steps',
    group: 'navigation',
    title: 'Steps 步骤条',
    sceneTitle: 'Steps',
    path: '/components/steps',
    Component: StepsScene,
  },
  {
    id: 'tab-bar',
    group: 'navigation',
    title: 'TabBar 底部导航栏',
    sceneTitle: 'TabBar',
    path: '/components/tab-bar',
    Component: TabBarScene,
  },
  {
    id: 'action-bar',
    group: 'navigation',
    title: 'ActionBar 底部操作栏',
    sceneTitle: 'ActionBar',
    path: '/components/action-bar',
    Component: ActionBarScene,
  },
  {
    id: 'popup',
    group: 'feedback',
    title: 'Popup 浮层',
    sceneTitle: 'Popup',
    path: '/components/popup',
    Component: PopupScene,
  },
  {
    id: 'toast',
    group: 'feedback',
    title: 'Toast 轻提示',
    sceneTitle: 'Toast',
    path: '/components/toast',
    Component: ToastScene,
  },
  {
    id: 'confirm',
    group: 'feedback',
    title: 'Confirm 确认弹窗',
    sceneTitle: 'Confirm',
    path: '/components/confirm',
    Component: ConfirmScene,
  },
  {
    id: 'action-sheet',
    group: 'feedback',
    title: 'ActionSheet 动作面板',
    sceneTitle: 'ActionSheet',
    path: '/components/action-sheet',
    Component: ActionSheetScene,
  },
  {
    id: 'notice-bar',
    group: 'feedback',
    title: 'NoticeBar 通知提示条',
    sceneTitle: 'NoticeBar',
    path: '/components/notice-bar',
    Component: NoticeBarScene,
  },
  {
    id: 'spin-loading',
    group: 'feedback',
    title: 'SpinLoading 加载指示器',
    sceneTitle: 'SpinLoading',
    path: '/components/spin-loading',
    Component: SpinLoadingScene,
  },
  {
    id: 'skeleton',
    group: 'feedback',
    title: 'Skeleton 骨架屏',
    sceneTitle: 'Skeleton',
    path: '/components/skeleton',
    Component: SkeletonScene,
  },
  {
    id: 'collapse',
    group: 'feedback',
    title: 'Collapse 折叠面板',
    sceneTitle: 'Collapse',
    path: '/components/collapse',
    Component: CollapseScene,
  },
  {
    id: 'result',
    group: 'feedback',
    title: 'Result 结果状态',
    sceneTitle: 'Result',
    path: '/components/result',
    Component: ResultScene,
  },
  {
    id: 'image-preview',
    group: 'feedback',
    title: 'ImagePreview 图片预览',
    sceneTitle: 'ImagePreview',
    path: '/components/image-preview',
    Component: ImagePreviewScene,
  },
  {
    id: 'form',
    group: 'form',
    title: 'Form 表单',
    sceneTitle: 'Form',
    path: '/components/form',
    Component: FormScene,
  },
  {
    id: 'input',
    group: 'form',
    title: 'Input 输入框',
    sceneTitle: 'Input',
    path: '/components/input',
    Component: InputScene,
  },
  {
    id: 'text-area',
    group: 'form',
    title: 'TextArea 多行文本框',
    sceneTitle: 'TextArea',
    path: '/components/text-area',
    Component: TextAreaScene,
  },
  {
    id: 'switch',
    group: 'form',
    title: 'Switch 开关',
    sceneTitle: 'Switch',
    path: '/components/switch',
    Component: SwitchScene,
  },
  {
    id: 'checkbox',
    group: 'form',
    title: 'Checkbox 复选框',
    sceneTitle: 'Checkbox',
    path: '/components/checkbox',
    Component: CheckboxScene,
  },
  {
    id: 'check-list',
    group: 'form',
    title: 'CheckList 列表勾选',
    sceneTitle: 'CheckList',
    path: '/components/check-list',
    Component: CheckListScene,
  },
  {
    id: 'selector',
    group: 'form',
    title: 'Selector 选择标签组',
    sceneTitle: 'Selector',
    path: '/components/selector',
    Component: SelectorScene,
  },
  {
    id: 'search-bar',
    group: 'form',
    title: 'SearchBar 搜索栏',
    sceneTitle: 'SearchBar',
    path: '/components/search-bar',
    Component: SearchBarScene,
  },
  {
    id: 'image-uploader',
    group: 'form',
    title: 'ImageUploader 图片上传',
    sceneTitle: 'ImageUploader',
    path: '/components/image-uploader',
    Component: ImageUploaderScene,
  },
  {
    id: 'picker',
    group: 'form',
    title: 'Picker 滚轮选择器',
    sceneTitle: 'Picker',
    path: '/components/picker',
    Component: PickerScene,
  },
  {
    id: 'date-picker',
    group: 'form',
    title: 'DatePicker 日期选择器',
    sceneTitle: 'DatePicker',
    path: '/components/date-picker',
    Component: DatePickerScene,
  },
  {
    id: 'calendar',
    group: 'form',
    title: 'Calendar 日历',
    sceneTitle: 'Calendar',
    path: '/components/calendar',
    Component: CalendarScene,
  },
  {
    id: 'pull-to-refresh',
    group: 'list',
    title: 'PullToRefresh 下拉刷新',
    sceneTitle: 'PullToRefresh',
    path: '/components/pull-to-refresh',
    Component: PullToRefreshScene,
    flushTop: true,
  },
  {
    id: 'infinite-scroll',
    group: 'list',
    title: 'InfiniteScroll 触底加载',
    sceneTitle: 'InfiniteScroll',
    path: '/components/infinite-scroll',
    Component: InfiniteScrollScene,
    flushTop: true,
  },
  {
    id: 'filter-bar',
    group: 'list',
    title: 'FilterBar 筛选栏',
    sceneTitle: 'FilterBar',
    path: '/components/filter-bar',
    Component: FilterBarScene,
  },
];

export function isMobileIntroPath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/';
  return normalized === '/' || normalized === '/index' || normalized === '/index.html';
}

export function isMobileGuidePath(pathname: string): boolean {
  const normalized = pathname.replace(/\/$/, '') || '/';
  return normalized === '/guide' || normalized.startsWith('/guide/');
}

export function matchMobileComponent(pathname: string): MobileComponentEntry | undefined {
  return MOBILE_COMPONENTS.find(
    (entry) =>
      pathname === entry.path ||
      pathname === `${entry.path}.html` ||
      pathname.startsWith(`${entry.path}/`),
  );
}
