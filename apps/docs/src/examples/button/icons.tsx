import { Button, Flex } from '@ifhover/leaf-ui';
import { ArrowRight, Plus } from 'lucide-react';

export function ButtonIcons() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button>
        <Plus />
        新建项目
      </Button>
      <Button>
        下一步
        <ArrowRight />
      </Button>
      <Button size="icon" aria-label="新建项目">
        <Plus />
      </Button>
    </Flex>
  );
}
