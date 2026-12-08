import { Button, Dropdown, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DropdownCheckbox() {
  const [details, setDetails] = useState(true);
  return (
    <Flex direction="column" gap="md" align="start">
      <Dropdown
        items={[
          {
            key: 'details',
            label: '显示详情',
            type: 'checkbox',
            checked: details,
            onCheckedChange: setDetails,
          },
        ]}
      >
        <Button variant="outline">显示选项</Button>
      </Dropdown>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {details ? '详情已显示' : '详情已隐藏'}
      </span>
    </Flex>
  );
}
