import { Flex, TagGroup } from '@ifhover/leaf-ui';

import { useState } from 'react';

export function TagSelection() {
  const [value, setValue] = useState<string[]>(['design']);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <TagGroup
        options={[
          { value: 'design', label: 'Design' },
          { value: 'dev', label: 'Development' },
        ]}
        value={value}
        onChange={setValue}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Selected: {value.join(', ') || 'None'}
      </span>
    </Flex>
  );
}
