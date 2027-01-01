import { Flex, Tag } from '@ifhover/leaf-ui';
import { Check, CircleAlert, CircleX } from 'lucide-react';

export function TagIcons() {
  return (
    <Flex align="center" gap="md" wrap>
      <Tag color="success" icon={<Check />}>
        Approved
      </Tag>
      <Tag color="warning" icon={<CircleAlert />}>
        Pending review
      </Tag>
      <Tag color="danger" icon={<CircleX />}>
        Rejected
      </Tag>
    </Flex>
  );
}
