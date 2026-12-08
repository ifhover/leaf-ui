import { Flex, Menu } from '@ifhover/leaf-ui';

const items = [
  { key: 'home', label: '首页' },
  { key: 'projects', label: '项目' },
  { key: 'settings', label: '设置' },
];

const variants = [
  { value: 'neutral', label: '中性（默认）' },
  { value: 'raised', label: '浮起' },
  { value: 'primary', label: '主题色' },
] as const;

export function MenuAppearance() {
  return (
    <Flex direction="column" gap="lg">
      {variants.map(({ value, label }) => (
        <Flex key={value} direction="column" gap="sm">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Menu
            aria-label={`${label}外观`}
            variant={value}
            defaultSelectedKey="projects"
            items={items}
          />
        </Flex>
      ))}
    </Flex>
  );
}
