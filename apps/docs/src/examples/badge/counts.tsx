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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>数量上限</span>
      <Flex align="center" wrap>
        <Badge count={120} aria-label="120 条未读通知">
          <Button size="icon" aria-label="通知">
            <Bell />
          </Button>
        </Badge>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>显示零值</span>
      <Flex align="center" wrap>
        <Badge count={0} showZero aria-label="0 条未读通知">
          <Button size="icon" aria-label="通知">
            <Bell />
          </Button>
        </Badge>
      </Flex>
    </div>
  );
}
