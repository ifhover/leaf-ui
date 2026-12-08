import { Button, Flex, useNotification } from '@ifhover/leaf-ui';
import { useId, useState } from 'react';

export function NotificationActions() {
  const notification = useNotification();
  const key = useId();
  const [read, setRead] = useState(false);
  return (
    <Flex direction="column" align="start" gap="md">
      <Button
        onClick={() => {
          setRead(false);
          notification.open({
            key,
            title: 'New document comment',
            description: 'Someone left a comment on your document.',
            duration: 0,
            actions: (
              <Button
                size="sm"
                onClick={() => {
                  setRead(true);
                  notification.close(key);
                }}
              >
                Mark as read
              </Button>
            ),
          });
        }}
      >
        Show notification with action
      </Button>
      {read && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Marked as read
        </span>
      )}
    </Flex>
  );
}
