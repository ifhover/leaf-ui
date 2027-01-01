import { Checkbox, Flex } from '@ifhover/leaf-ui';

export function CheckboxDisabled() {
  return (
    <Flex direction="column" align="start" gap="md">
      <Checkbox disabled>接收项目动态</Checkbox>
      <Checkbox disabled defaultChecked>
        接收项目动态
      </Checkbox>
    </Flex>
  );
}
