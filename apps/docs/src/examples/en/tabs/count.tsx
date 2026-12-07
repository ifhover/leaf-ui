import { Space, Tabs, Text } from '@ifhover/leaf-ui';
import { Bell, CheckCircle2, Inbox } from 'lucide-react';

const items = [
  { key: 'all', icon: <Inbox aria-hidden="true" />, label: 'All updates', count: 24 },
  { key: 'unread', icon: <Bell aria-hidden="true" />, label: 'Unread', count: 6 },
  { key: 'done', icon: <CheckCircle2 aria-hidden="true" />, label: 'Resolved', count: 0 },
];

export function TabsCount() {
  return (
    <Space direction="vertical" align="stretch" size="lg">
      <Space direction="vertical" align="stretch" size="sm">
        <Text tone="muted">Line with count</Text>
        <Tabs aria-label="Line tabs with counts" items={items} />
      </Space>
      <Space direction="vertical" align="stretch" size="sm">
        <Text tone="muted">Segmented with count</Text>
        <Tabs aria-label="Segmented tabs with counts" type="segmented" items={items} />
      </Space>
    </Space>
  );
}
