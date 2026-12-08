import { Button, Drawer } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DrawerBasic() {
  const [open, setOpen] = useState(false);
  return (
    <>
      <Button onClick={() => setOpen(true)}>View details</Button>
      <Drawer
        open={open}
        title="Document details"
        description="Maintained by the design team, including version and permission notes."
        onClose={() => setOpen(false)}
      >
        <p>This document is maintained by the design team and was last updated this week.</p>
      </Drawer>
    </>
  );
}
