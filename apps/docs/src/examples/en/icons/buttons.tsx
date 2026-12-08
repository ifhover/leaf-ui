import { Button, Flex } from '@ifhover/leaf-ui';
import { ArrowRight, Plus } from 'lucide-react';

export function IconButtons() {
  return (
    <Flex wrap align="center" gap="md">
      <Button>
        <Plus />
        New project
      </Button>
      <Button>
        Continue
        <ArrowRight />
      </Button>
      <Button size="icon" aria-label="Add project">
        <Plus />
      </Button>
    </Flex>
  );
}
