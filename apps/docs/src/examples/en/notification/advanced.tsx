import { Button, Flex, useNotification } from '@ifhover/leaf-ui';

export function NotificationOptions() {
  const notification = useNotification();
  return (
    <Flex wrap align="center" gap="md">
      <Button
        variant="outline"
        onClick={() =>
          notification.success({
            title: 'Saved successfully',
            description: 'All changes were saved.',
            placement: 'bottom-right',
          })
        }
      >
        Success
      </Button>
      <Button
        variant="danger"
        onClick={() =>
          notification.danger({
            key: 'sync',
            title: 'Sync failed',
            description: 'Check your connection and retry.',
            duration: 0,
          })
        }
      >
        Persistent error
      </Button>
      <Button
        onClick={() => notification.open({ key: 'sync', title: 'Syncing again', duration: 2 })}
      >
        Update notification
      </Button>
    </Flex>
  );
}
