import { Flex, Switch } from '@ifhover/leaf-ui';

export function SwitchSizes() {
  return (
    <Flex align="center" gap="lg" wrap>
      <Switch size="sm" aria-label="Small notification switch" defaultChecked />
      <Switch aria-label="Default notification switch" defaultChecked />
      <Switch size="lg" aria-label="Large notification switch" defaultChecked />
    </Flex>
  );
}
