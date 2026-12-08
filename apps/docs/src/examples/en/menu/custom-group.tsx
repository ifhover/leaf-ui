import { Button, Flex, MenuGroup } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function MenuCustomGroup() {
  const [created, setCreated] = useState(false);
  return (
    <MenuGroup title="Quick actions">
      <Flex direction="column" align="start" gap="md">
        <Button onClick={() => setCreated(true)}>Create project</Button>
        {created && <span role="status">Project created</span>}
      </Flex>
    </MenuGroup>
  );
}
