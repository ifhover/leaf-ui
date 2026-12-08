import { Badge, Button, Flex } from '@ifhover/leaf-ui';
import { Bell } from 'lucide-react';

export function BadgeCounts() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Over limit</span>
      <Flex align="center" wrap>
        <Badge count={120} aria-label="120 unread notifications">
          <Button size="icon" aria-label="Notifications">
            <Bell />
          </Button>
        </Badge>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Show zero</span>
      <Flex align="center" wrap>
        <Badge count={0} showZero aria-label="0 unread notifications">
          <Button size="icon" aria-label="Notifications">
            <Bell />
          </Button>
        </Badge>
      </Flex>
    </div>
  );
}
