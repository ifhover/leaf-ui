import type { ComponentType } from 'react';
import { BookingTemplateScene } from './booking-template';
import { FeedTemplateScene } from './feed-template';
import { FeedbackTemplateScene } from './feedback-template';
import { FilterListTemplateScene } from './filter-list-template';
import { ProfileTemplateScene } from './profile-template';
import { SettingsTemplateScene } from './settings-template';

export type MobileTemplateId =
  | 'settings'
  | 'feed'
  | 'filter-list'
  | 'profile'
  | 'booking'
  | 'feedback';

export interface MobileTemplateEntry {
  id: MobileTemplateId;
  title: string;
  sceneTitle: string;
  description: string;
  path: string;
  Component: ComponentType;
}

export const MOBILE_TEMPLATES: MobileTemplateEntry[] = [
  {
    id: 'settings',
    title: '账户与系统设置',
    sceneTitle: '账户设置',
    description: '由导航栏、圆形头像上传、分段设置表单与底部操作面板组成的系统设置页。',
    path: '/templates/settings',
    Component: SettingsTemplateScene,
  },
  {
    id: 'feed',
    title: '发现与资讯流',
    sceneTitle: '发现灵感',
    description: '顶部搜索栏与标签页一体固定，结合下拉刷新、图文卡片流、大图预览与底部导航。',
    path: '/templates/feed',
    Component: FeedTemplateScene,
  },
  {
    id: 'filter-list',
    title: '多维筛选列表',
    sceneTitle: '多维筛选',
    description:
      '组合关键词搜索、排序与媒介浮层、双列规格滚轮、多维右侧筛选抽屉与已选条件芯片条的检索列表。',
    path: '/templates/filter-list',
    Component: FilterListTemplateScene,
  },
  {
    id: 'profile',
    title: '个人主页与相册',
    sceneTitle: '个人主页',
    description: '个人名片卡、数据指标、双列作品画廊预览、空状态收藏夹与底部导航栏组合。',
    path: '/templates/profile',
    Component: ProfileTemplateScene,
  },
  {
    id: 'booking',
    title: '差旅与日程预约',
    sceneTitle: '行程预约',
    description: '日期区间日历、到店时间选择器、房型卡片选择与增值勾选及底部费用明细浮层。',
    path: '/templates/booking',
    Component: BookingTemplateScene,
  },
  {
    id: 'feedback',
    title: '工单与问题反馈',
    sceneTitle: '意见反馈',
    description: '胶囊标签筛选、多行文本框、多图上传、渐隐提交加载按钮与提交成功结果页。',
    path: '/templates/feedback',
    Component: FeedbackTemplateScene,
  },
];

export function matchMobileTemplate(pathname: string): MobileTemplateEntry | undefined {
  return MOBILE_TEMPLATES.find(
    (entry) =>
      pathname === entry.path ||
      pathname === `${entry.path}.html` ||
      pathname.startsWith(`${entry.path}/`),
  );
}
