import { Flex, Skeleton } from '@ifhover/leaf-ui';

export function SkeletonElements() {
  return (
    <Flex wrap align="center" gap="md">
      <Skeleton.Avatar />
      <Skeleton.Button />
      <Skeleton.Input size="sm" />
      <Skeleton.Image size={72} />
    </Flex>
  );
}
