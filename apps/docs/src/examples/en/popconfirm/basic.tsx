import { Button, Flex, Popconfirm } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function PopconfirmBasic() {
  const [removed, setRemoved] = useState(false);
  return (
    <Flex direction="column" gap="md" align="start">
      <Popconfirm
        title="Remove this project?"
        description="You can restore it from the recycle bin."
        onConfirm={() => setRemoved(true)}
      >
        <Button variant="danger" disabled={removed}>
          Remove project
        </Button>
      </Popconfirm>
      {removed && <span role="status">Project removed.</span>}
    </Flex>
  );
}
