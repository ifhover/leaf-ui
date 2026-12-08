import type { DropdownItem } from '@ifhover/leaf-ui';
import { Button, Dropdown, Flex, Tag } from '@ifhover/leaf-ui';
import { ChevronDown, Copy, Download, Pencil } from 'lucide-react';
import { useState } from 'react';

const items: DropdownItem[] = [
  {
    key: 'edit',
    label: '编辑',
    icon: <Pencil />,
    extra: <span style={{ color: 'var(--leaf-color-text-muted)' }}>Ctrl E</span>,
  },
  { key: 'copy', label: '复制链接', icon: <Copy />, extra: <Tag size="sm">新</Tag> },
  {
    key: 'export',
    label: '导出',
    icon: <Download />,
    extra: <span style={{ color: 'var(--leaf-color-text-muted)' }}>CSV</span>,
    children: [
      { key: 'all', label: '全部数据' },
      { key: 'selected', label: '当前选择' },
    ],
  },
];

export function DropdownExtra() {
  const [action, setAction] = useState('');
  return (
    <Flex direction="column" gap="md" align="start">
      <Dropdown items={items} onSelect={setAction}>
        <Button variant="outline">
          更多操作
          <ChevronDown />
        </Button>
      </Dropdown>
      {action && <span role="status">已选择: {action}</span>}
    </Flex>
  );
}
