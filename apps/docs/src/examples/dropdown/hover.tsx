import { Button, Dropdown, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DropdownHover() {
  const [action, setAction] = useState('');
  return (
    <Flex direction="column" gap="md" align="start">
      <Dropdown
        trigger="hover"
        items={[
          { key: 'edit', label: '编辑' },
          { key: 'copy', label: '复制' },
        ]}
        onSelect={setAction}
      >
        <Button variant="outline">悬停展开</Button>
      </Dropdown>
      {action && <span role="status">已选择: {action}</span>}
    </Flex>
  );
}
