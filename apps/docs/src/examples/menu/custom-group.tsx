import { Button, Flex, MenuGroup } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function MenuCustomGroup() {
  const [created, setCreated] = useState(false);
  return (
    <MenuGroup title="快捷操作">
      <Flex direction="column" align="start" gap="md">
        <Button onClick={() => setCreated(true)}>创建项目</Button>
        {created && <span role="status">项目已创建</span>}
      </Flex>
    </MenuGroup>
  );
}
