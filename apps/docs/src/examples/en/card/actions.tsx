import { Button, Card, Flex, LinkButton, Text } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function CardActions() {
  const [saved, setSaved] = useState(false);

  return (
    <Card
      title="Project details"
      extra={
        <LinkButton disabled={!saved} onClick={() => setSaved(false)}>
          Reset
        </LinkButton>
      }
      footer={
        <Flex justify="end" gap="sm">
          <Button variant="outline" disabled={!saved} onClick={() => setSaved(false)}>
            Revert
          </Button>
          <Button variant="solid" disabled={saved} onClick={() => setSaved(true)}>
            Save
          </Button>
        </Flex>
      }
    >
      <Text role="status">{saved ? 'Changes saved.' : 'There are unsaved changes.'}</Text>
    </Card>
  );
}
