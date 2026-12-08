import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerDashed() {
  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>实线</span>
        <Divider />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>虚线</span>
        <Divider dashed />
      </Flex>
    </Flex>
  );
}
