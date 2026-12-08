import { Button, Drawer, type DrawerProps, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

const placements = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'top', label: 'Top' },
  { value: 'bottom', label: 'Bottom' },
] as const;

export function DrawerPlacement() {
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<DrawerProps['placement']>('right');
  return (
    <>
      <Flex wrap align="center" gap="md">
        {placements.map((item) => (
          <Button
            key={item.value}
            onClick={() => {
              setPlacement(item.value);
              setOpen(true);
            }}
          >
            {item.label}
          </Button>
        ))}
      </Flex>
      <Drawer
        open={open}
        placement={placement}
        title="Document details"
        description="Drawers float with edge insets; bottom placement defaults to a swipe-to-close handle."
        onClose={() => setOpen(false)}
      >
        <p>
          {placement === 'bottom'
            ? 'Bottom placement enables showSwipeHandle by default so dragging the top handle downward closes the drawer.'
            : 'Open details from the selected edge as a floating rounded panel; set showSwipeHandle to enable swipe-to-close on any side.'}
        </p>
      </Drawer>
    </>
  );
}
