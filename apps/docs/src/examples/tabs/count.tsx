import { Flex, Tabs } from '@ifhover/leaf-ui';
import { Bell, CheckCircle2, Inbox } from 'lucide-react';

const items = [
  { key: 'all', icon: <Inbox aria-hidden="true" />, label: '全部通知', count: 24 },
  { key: 'unread', icon: <Bell aria-hidden="true" />, label: '未读消息', count: 6 },
  { key: 'done', icon: <CheckCircle2 aria-hidden="true" />, label: '已处理', count: 0 },
];

export function TabsCount() {
  return (
    <Flex direction="column" align="stretch" gap="lg">
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>线形计数（line）</span>
        <Tabs aria-label="线形计数标签" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>分段计数（segmented）</span>
        <Tabs aria-label="分段计数标签" type="segmented" items={items} />
      </Flex>
    </Flex>
  );
}
