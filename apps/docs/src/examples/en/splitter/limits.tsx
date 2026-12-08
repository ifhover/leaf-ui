import { Flex, Splitter } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SplitterLimits() {
  const [sizes, setSizes] = useState<readonly number[]>([35, 65]);

  return (
    <Flex direction="column" gap={16}>
      <Splitter
        style={{ height: 240 }}
        defaultSizes={[35, 65]}
        onResize={setSizes}
        panels={[
          { key: 'left', min: 20, max: 55, children: <span>Left panel</span> },
          { key: 'right', min: 30, children: <span>Right panel</span> },
        ]}
      />
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>
        Left proportion: {Math.round(sizes[0] ?? 0)}%
      </span>
    </Flex>
  );
}
