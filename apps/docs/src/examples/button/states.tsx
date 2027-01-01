import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonStates() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button disabled>保存</Button>
      <Button loading>保存</Button>
      <Button loading loadingMode="inline">
        保存
      </Button>
    </Flex>
  );
}
