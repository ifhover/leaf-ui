import { Flex, Switch } from '@ifhover/leaf-ui';

export function SwitchStates() {
  return (
    <Flex direction="column" align="start" gap="md">
      <Switch disabled defaultChecked>
        Message notifications
      </Switch>
      <Switch loading defaultChecked>
        Message notifications
      </Switch>
    </Flex>
  );
}
