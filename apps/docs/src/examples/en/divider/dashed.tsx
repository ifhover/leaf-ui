import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerDashed() {
  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Solid</span>
        <Divider />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Dashed</span>
        <Divider dashed />
      </Flex>
    </Flex>
  );
}
