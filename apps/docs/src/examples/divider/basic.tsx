import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerBasic() {
  return (
    <Flex direction="column" gap="sm">
      <span>项目资料</span>
      <Divider />
      <span>团队成员</span>
    </Flex>
  );
}
