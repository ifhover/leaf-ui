import { Badge, Flex } from '@ifhover/leaf-ui';
import { Bell, Mail } from 'lucide-react';

export function BadgeBasic() {
  return (
    <Flex align="center" gap="lg">
      <Badge count={8} aria-label="8 条未读通知">
        <Bell aria-hidden="true" />
      </Badge>
      <Badge dot aria-label="有未读消息">
        <Mail aria-hidden="true" />
      </Badge>
    </Flex>
  );
}
