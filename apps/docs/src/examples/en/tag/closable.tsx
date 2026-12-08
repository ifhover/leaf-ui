import { Flex, Tag } from '@ifhover/leaf-ui';

import { useState } from 'react';

export function TagClosable() {
  const [tags, setTags] = useState(['Leaf', 'React']);
  return (
    <Flex wrap align="center" gap="md">
      {tags.map((tag) => (
        <Tag
          key={tag}
          closable
          onClose={() => setTags((items) => items.filter((item) => item !== tag))}
        >
          {tag}
        </Tag>
      ))}
      {tags.length === 0 && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          All tags closed
        </span>
      )}
    </Flex>
  );
}
