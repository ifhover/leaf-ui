import { Flex, Tabs } from '@ifhover/leaf-ui';
import { Bell, CheckCircle2, Inbox } from 'lucide-react';

const items = [
  { key: 'all', icon: <Inbox aria-hidden="true" />, label: 'All updates', count: 24 },
  { key: 'unread', icon: <Bell aria-hidden="true" />, label: 'Unread', count: 6 },
  { key: 'done', icon: <CheckCircle2 aria-hidden="true" />, label: 'Resolved', count: 0 },
];

export function TabsCount() {
  return (
    <Flex direction="column" align="stretch" gap="lg">
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Line with count</span>
        <Tabs aria-label="Line tabs with counts" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Segmented with count</span>
        <Tabs aria-label="Segmented tabs with counts" type="segmented" items={items} />
      </Flex>
    </Flex>
  );
}
