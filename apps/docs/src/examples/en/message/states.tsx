import { Button, Flex, useMessage } from '@ifhover/leaf-ui';

export function MessageStates() {
  const { message } = useMessage();
  return (
    <Flex wrap align="center" gap="md">
      <Button onClick={() => message.info('You have a new comment')}>Info</Button>
      <Button onClick={() => message.success('Changes saved')}>Success</Button>
      <Button onClick={() => message.warning('You have unsaved changes')}>Warning</Button>
      <Button onClick={() => message.danger('Unable to save. Please try again.')}>Error</Button>
    </Flex>
  );
}
