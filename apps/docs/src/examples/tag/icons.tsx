import { Flex, Tag } from '@ifhover/leaf-ui';
import { Check, CircleAlert, CircleX } from 'lucide-react';

export function TagIcons() {
  return (
    <Flex align="center" gap="md" wrap>
      <Tag color="success" icon={<Check />}>
        已通过
      </Tag>
      <Tag color="warning" icon={<CircleAlert />}>
        待确认
      </Tag>
      <Tag color="danger" icon={<CircleX />}>
        已拒绝
      </Tag>
    </Flex>
  );
}
