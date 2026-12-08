import { Flex, Tabs } from '@ifhover/leaf-ui';

const items = [
  { key: 'overview', label: 'Overview', children: 'Overview content' },
  { key: 'settings', label: 'Settings', children: 'Settings content' },
];
export function TabsAppearances() {
  return (
    <Flex direction="column" align="stretch" gap="lg">
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Line</span>
        <Tabs aria-label="Line" type="line" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Card</span>
        <Tabs aria-label="Card" type="card" items={items} />
      </Flex>
      <Flex direction="column" align="stretch" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Segmented</span>
        <Tabs aria-label="Segmented" type="segmented" items={items} />
      </Flex>
    </Flex>
  );
}
