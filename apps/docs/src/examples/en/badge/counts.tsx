import { Badge, Flex } from '@ifhover/leaf-ui';

export function BadgeCounts() {
  return (
    <Flex align="center" gap="md" wrap>
      <Badge count={8} />
      <Badge count={120} max={99} />
      <Badge count={0} showZero />
    </Flex>
  );
}
