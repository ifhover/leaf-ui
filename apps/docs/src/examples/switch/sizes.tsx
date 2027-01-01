import { Flex, Switch } from '@ifhover/leaf-ui';

export function SwitchSizes() {
  return (
    <Flex align="center" gap="lg" wrap>
      <Switch size="sm" aria-label="小号通知开关" defaultChecked />
      <Switch aria-label="默认通知开关" defaultChecked />
      <Switch size="lg" aria-label="大号通知开关" defaultChecked />
    </Flex>
  );
}
