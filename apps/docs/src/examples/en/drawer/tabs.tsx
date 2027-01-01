import { Button, Drawer } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DrawerTabs() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Button onClick={() => setOpen(true)}>View service details</Button>
      <Drawer
        open={open}
        title="API Gateway"
        onClose={() => setOpen(false)}
        tabs={{
          items: [
            {
              key: 'overview',
              label: 'Overview',
              children: (
                <dl
                  style={{ display: 'grid', gridTemplateColumns: 'auto 1fr', gap: 12, margin: 0 }}
                >
                  <dt>Region</dt>
                  <dd style={{ margin: 0 }}>us-east-1</dd>
                  <dt>Version</dt>
                  <dd style={{ margin: 0 }}>v2.4.0</dd>
                  <dt>Owner</dt>
                  <dd style={{ margin: 0 }}>Platform team</dd>
                </dl>
              ),
            },
            {
              key: 'changelog',
              label: 'Changelog',
              children: <p>The latest release enabled automatic connection pool scaling.</p>,
            },
          ],
        }}
      />
    </>
  );
}
