import { Flex, Skeleton } from '@ifhover/leaf-ui';

export function SkeletonShapes() {
  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>默认条目</span>
        <Skeleton avatar />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>圆角条目</span>
        <Skeleton avatar round />
      </Flex>
    </Flex>
  );
}
