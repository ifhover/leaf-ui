import { Button, Flex } from '@ifhover/leaf-ui';
import { Trash2 } from 'lucide-react';

export function ButtonDanger() {
  return (
    <Flex align="center" gap={12} wrap>
      <Button variant="danger">删除项目</Button>
      <Button variant="danger">
        <Trash2 />
        删除
      </Button>
      <Button variant="danger" size="icon" aria-label="删除">
        <Trash2 />
      </Button>
      <Button variant="danger" disabled>
        禁止删除
      </Button>
    </Flex>
  );
}
