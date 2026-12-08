import { Flex, Tabs } from '@ifhover/leaf-ui';

const items = [
  { key: 'overview', label: '概览', children: '概览内容' },
  { key: 'settings', label: '设置', children: '设置内容' },
];
export function TabsAppearances() {
  return (
    <Flex direction="column" align="stretch" gap="lg">
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>线形</span>
        <Tabs aria-label="线形" type="line" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>卡片</span>
        <Tabs aria-label="卡片" type="card" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>分段</span>
        <Tabs aria-label="分段" type="segmented" items={items} />
      </Flex>
    </Flex>
  );
}
