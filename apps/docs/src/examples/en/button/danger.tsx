import { Button, Flex } from '@ifhover/leaf-ui';
import { Trash2 } from 'lucide-react';

export function ButtonDanger() {
  return (
    <Flex align="center" gap={12} wrap>
      <Button variant="danger">Delete project</Button>
      <Button variant="danger">
        <Trash2 />
        Delete
      </Button>
      <Button variant="danger" size="icon" aria-label="Delete">
        <Trash2 />
      </Button>
      <Button variant="danger" disabled>
        Disabled
      </Button>
    </Flex>
  );
}
