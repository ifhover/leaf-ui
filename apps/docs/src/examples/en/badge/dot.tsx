import { Badge, Button } from '@ifhover/leaf-ui';
import { Mail } from 'lucide-react';
import { useState } from 'react';

export function BadgeDot() {
  const [unread, setUnread] = useState(true);

  return (
    <Badge dot={unread} aria-label={unread ? 'Unread messages' : undefined}>
      <Button onClick={() => setUnread(!unread)}>
        <Mail />
        {unread ? 'Mark as read' : 'Mark as unread'}
      </Button>
    </Badge>
  );
}
