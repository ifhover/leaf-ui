import { Flex, Skeleton } from '@ifhover/leaf-ui';

export function SkeletonShapes() {
  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Default rows</span>
        <Skeleton avatar />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Rounded rows</span>
        <Skeleton avatar round />
      </Flex>
    </Flex>
  );
}
