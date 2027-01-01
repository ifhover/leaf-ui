import { Flex, Loading } from '@ifhover/leaf-ui';

export function LoadingSizes() {
  return (
    <Flex align="center" gap="lg">
      <Loading size="sm" />
      <Loading />
      <Loading size="lg" />
    </Flex>
  );
}
