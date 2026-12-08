import { Flex, TagGroup } from '@ifhover/leaf-ui';

import { useState } from 'react';

export function TagSelection() {
  const [value, setValue] = useState<string[]>(['design']);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <TagGroup
        options={[
          { value: 'design', label: '设计' },
          { value: 'dev', label: '开发' },
        ]}
        value={value}
        onChange={setValue}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        已选：{value.join(', ') || '无'}
      </span>
    </Flex>
  );
}
