import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonSizes() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button size="xs">保存</Button>
      <Button size="sm">保存</Button>
      <Button>保存</Button>
    </Flex>
  );
}
