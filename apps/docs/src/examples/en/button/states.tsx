import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonStates() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button disabled>Save</Button>
      <Button loading>Save</Button>
      <Button loading loadingMode="inline">
        Save
      </Button>
    </Flex>
  );
}
