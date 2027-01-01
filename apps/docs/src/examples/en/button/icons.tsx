import { Button, Flex } from '@ifhover/leaf-ui';
import { ArrowRight, Plus } from 'lucide-react';

export function ButtonIcons() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button>
        <Plus />
        New project
      </Button>
      <Button>
        Next
        <ArrowRight />
      </Button>
      <Button size="icon" aria-label="New project">
        <Plus />
      </Button>
    </Flex>
  );
}
