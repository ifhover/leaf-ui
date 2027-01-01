import { Flex, Switch } from '@ifhover/leaf-ui';

export function SwitchStates() {
  return (
    <Flex direction="column" align="start" gap="md">
      <Switch disabled defaultChecked>
        消息通知
      </Switch>
      <Switch loading defaultChecked>
        消息通知
      </Switch>
    </Flex>
  );
}
