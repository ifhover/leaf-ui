import { Button, ConfigProvider, Modal } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ConfigProviderModalDefaults() {
  const [open, setOpen] = useState(false);
  return (
    <ConfigProvider components={{ Modal: { maskClosable: false } }}>
      <Button onClick={() => setOpen(true)}>Open dialog</Button>
      <Modal open={open} title="Keep current content" onClose={() => setOpen(false)}>
        <p>
          Clicking the mask keeps this dialog open. Use the close button, footer actions or Escape
          to close it.
        </p>
      </Modal>
    </ConfigProvider>
  );
}
