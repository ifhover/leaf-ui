import { Badge, Flex } from '@ifhover/leaf-ui';
import { Bell, Mail } from 'lucide-react';

export function BadgeBasic() {
  return (
    <Flex align="center" gap="lg">
      <Badge count={8} aria-label="8 unread notifications">
        <Bell aria-hidden="true" />
      </Badge>
      <Badge dot aria-label="Unread messages">
        <Mail aria-hidden="true" />
      </Badge>
    </Flex>
  );
}
