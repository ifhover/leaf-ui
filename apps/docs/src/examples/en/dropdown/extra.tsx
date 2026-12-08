import type { DropdownItem } from '@ifhover/leaf-ui';
import { Button, Dropdown, Flex, Tag } from '@ifhover/leaf-ui';
import { ChevronDown, Copy, Download, Pencil } from 'lucide-react';
import { useState } from 'react';

const items: DropdownItem[] = [
  {
    key: 'edit',
    label: 'Edit',
    icon: <Pencil />,
    extra: <span style={{ color: 'var(--leaf-color-text-muted)' }}>Ctrl E</span>,
  },
  { key: 'copy', label: 'Copy link', icon: <Copy />, extra: <Tag size="sm">New</Tag> },
  {
    key: 'export',
    label: 'Export',
    icon: <Download />,
    extra: <span style={{ color: 'var(--leaf-color-text-muted)' }}>CSV</span>,
    children: [
      { key: 'all', label: 'All data' },
      { key: 'selected', label: 'Current selection' },
    ],
  },
];

export function DropdownExtra() {
  const [action, setAction] = useState('');
  return (
    <Flex direction="column" gap="md" align="start">
      <Dropdown items={items} onSelect={setAction}>
        <Button variant="outline">
          More actions
          <ChevronDown />
        </Button>
      </Dropdown>
      {action && <span role="status">Selected: {action}</span>}
    </Flex>
  );
}
