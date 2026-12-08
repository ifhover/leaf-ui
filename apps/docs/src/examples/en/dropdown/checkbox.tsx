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
            label: 'Show details',
            type: 'checkbox',
            checked: details,
            onCheckedChange: setDetails,
          },
        ]}
      >
        <Button variant="outline">Display options</Button>
      </Dropdown>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {details ? 'Details are visible' : 'Details are hidden'}
      </span>
    </Flex>
  );
}
