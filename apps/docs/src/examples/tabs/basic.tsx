import { Tabs } from '@ifhover/leaf-ui';
import { Activity, LayoutGrid, Settings } from 'lucide-react';

const items = [
  {
    key: 'overview',
    icon: <LayoutGrid aria-hidden="true" />,
    label: '概览',
    count: 12,
    children: '概览内容',
  },
  {
    key: 'activity',
    icon: <Activity aria-hidden="true" />,
    label: '动态',
    count: 4,
    children: '动态内容',
  },
  {
    key: 'settings',
    icon: <Settings aria-hidden="true" />,
    label: '设置',
    children: '设置内容',
  },
];

export function TabsBasic() {
  return <Tabs aria-label="内容分类" items={items} />;
}
