import { Flex, Menu } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function MenuControlled() {
  const [selectedKey, setSelectedKey] = useState('home');

  return (
    <Flex direction="column" gap="md">
      <Menu
        selectedKey={selectedKey}
        onSelect={setSelectedKey}
        items={[
          { key: 'home', label: 'Home' },
          { key: 'projects', label: 'Projects' },
          { key: 'settings', label: 'Settings' },
        ]}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Selected key: {selectedKey}
      </span>
    </Flex>
  );
}
