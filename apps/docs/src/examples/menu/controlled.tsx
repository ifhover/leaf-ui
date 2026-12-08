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
          { key: 'home', label: '首页' },
          { key: 'projects', label: '项目' },
          { key: 'settings', label: '设置' },
        ]}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        当前选中：{selectedKey}
      </span>
    </Flex>
  );
}
