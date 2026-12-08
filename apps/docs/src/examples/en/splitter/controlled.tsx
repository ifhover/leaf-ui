import { Button, Flex, Splitter } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SplitterControlled() {
  const [sizes, setSizes] = useState<readonly number[]>([35, 65]);

  return (
    <Flex direction="column" gap={16}>
      <Splitter
        style={{ height: 240 }}
        sizes={sizes}
        onResize={setSizes}
        panels={[
          { key: 'left', children: <span>Left panel</span> },
          { key: 'right', children: <span>Right panel</span> },
        ]}
      />
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>
        Current proportions: {sizes.map((size) => `${Math.round(size)}%`).join(' / ')}
      </span>
      <Flex>
        <Button onClick={() => setSizes([35, 65])}>Reset proportions</Button>
      </Flex>
    </Flex>
  );
}
