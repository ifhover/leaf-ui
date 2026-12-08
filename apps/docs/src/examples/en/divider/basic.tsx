import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerBasic() {
  return (
    <Flex direction="column" gap="sm">
      <span>Project details</span>
      <Divider />
      <span>Team members</span>
    </Flex>
  );
}
