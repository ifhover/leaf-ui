import { Badge, Button } from '@ifhover/leaf-ui';
import { Mail } from 'lucide-react';
import { useState } from 'react';

export function BadgeDot() {
  const [unread, setUnread] = useState(true);

  return (
    <Badge dot={unread} aria-label={unread ? '有未读消息' : undefined}>
      <Button onClick={() => setUnread(!unread)}>
        <Mail />
        {unread ? '标为已读' : '标为未读'}
      </Button>
    </Badge>
  );
}
