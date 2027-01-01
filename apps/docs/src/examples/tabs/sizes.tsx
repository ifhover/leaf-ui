import { Flex, Tabs } from '@ifhover/leaf-ui';

const items = [
  { key: 'overview', label: '概览', children: '概览内容' },
  { key: 'settings', label: '设置', children: '设置内容' },
];

const sizes = [
  { value: 'sm', label: '小尺寸' },
  { value: 'md', label: '默认尺寸' },
  { value: 'lg', label: '大尺寸' },
] as const;

export function TabsSizes() {
  return (
    <Flex direction="column" gap="lg">
      {sizes.map(({ value, label }) => (
        <Flex key={value} direction="column" gap="sm">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Tabs aria-label={label} items={items} size={value} />
        </Flex>
      ))}
    </Flex>
  );
}
