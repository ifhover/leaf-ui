import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonSizes() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button size="xs">Save</Button>
      <Button size="sm">Save</Button>
      <Button>Save</Button>
    </Flex>
  );
}
