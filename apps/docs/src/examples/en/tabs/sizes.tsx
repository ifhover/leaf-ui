import { Flex, Tabs } from '@ifhover/leaf-ui';

const items = [
  { key: 'overview', label: 'Overview', children: 'Overview content' },
  { key: 'settings', label: 'Settings', children: 'Settings content' },
];

const sizes = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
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
