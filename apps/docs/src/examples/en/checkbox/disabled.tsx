import { Checkbox, Flex } from '@ifhover/leaf-ui';

export function CheckboxDisabled() {
  return (
    <Flex direction="column" align="start" gap="md">
      <Checkbox disabled>Receive project news</Checkbox>
      <Checkbox disabled defaultChecked>
        Receive project news
      </Checkbox>
    </Flex>
  );
}
