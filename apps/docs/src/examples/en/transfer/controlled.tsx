import { Flex, Transfer, type TransferItem } from '@ifhover/leaf-ui';
import { useState } from 'react';

const items: TransferItem[] = [
  { key: '1', label: 'Resource 1' },
  { key: '2', label: 'Resource 2' },
  { key: '3', label: 'Resource 3' },
  { key: '4', label: 'Resource 4' },
  { key: '5', label: 'Resource 5', disabled: true },
  { key: '6', label: 'Resource 6' },
];

export function TransferControlled() {
  const [value, setValue] = useState<string[]>(['2', '4']);
  const [selectedKeys, setSelectedKeys] = useState<string[]>([]);
  return (
    <Flex justify="center">
      <Flex direction="column" align="stretch" gap="md">
        <Transfer
          items={items}
          value={value}
          onChange={setValue}
          selectedKeys={selectedKeys}
          onSelectionChange={setSelectedKeys}
        />
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Right-side keys: {value.join(', ') || 'None'}
        </span>
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Checked keys: {selectedKeys.join(', ') || 'None'}
        </span>
      </Flex>
    </Flex>
  );
}
