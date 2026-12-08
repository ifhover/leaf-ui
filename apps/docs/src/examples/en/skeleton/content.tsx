import { Button, Flex, Skeleton } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SkeletonContent() {
  const [loading, setLoading] = useState(true);

  return (
    <Flex direction="column" gap="md">
      <Flex>
        <Button onClick={() => setLoading((value) => !value)}>
          {loading ? 'Show content' : 'Show placeholder'}
        </Button>
      </Flex>
      <Skeleton loading={loading}>
        <span>Project content is ready.</span>
      </Skeleton>
    </Flex>
  );
}
