import { Tabs } from '@ifhover/leaf-ui';
import { Activity, LayoutGrid, Settings } from 'lucide-react';

const items = [
  {
    key: 'overview',
    icon: <LayoutGrid aria-hidden="true" />,
    label: 'Overview',
    count: 12,
    children: 'Overview content',
  },
  {
    key: 'activity',
    icon: <Activity aria-hidden="true" />,
    label: 'Activity',
    count: 4,
    children: 'Activity content',
  },
  {
    key: 'settings',
    icon: <Settings aria-hidden="true" />,
    label: 'Settings',
    children: 'Settings content',
  },
];

export function TabsBasic() {
  return <Tabs aria-label="Content categories" items={items} />;
}
