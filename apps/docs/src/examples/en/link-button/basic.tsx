import { Flex, LinkButton } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function LinkButtonBasic() {
  const [count, setCount] = useState(0);

  return (
    <Flex direction="column" gap="sm" align="start">
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api">Read API reference</LinkButton>
        <LinkButton onClick={() => setCount((current) => current + 1)}>
          Run inline action
        </LinkButton>
      </Flex>
      {count > 0 && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Triggered {count} times
        </span>
      )}
    </Flex>
  );
}
