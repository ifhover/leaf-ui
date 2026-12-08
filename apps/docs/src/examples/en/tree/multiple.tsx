import { Flex, Tree, type TreeNode } from '@ifhover/leaf-ui';
import { useState } from 'react';

const treeData: TreeNode[] = [
  {
    key: 'design',
    title: 'Design resources',
    children: [
      { key: 'components', title: 'Component guidelines' },
      { key: 'colors', title: 'Brand colors' },
      { key: 'archive', title: 'Archived resources (disabled)', disabled: true },
    ],
  },
  {
    key: 'engineering',
    title: 'Engineering',
    children: [
      { key: 'web', title: 'Website' },
      { key: 'mobile', title: 'Mobile app' },
    ],
  },
];

export function TreeMultiple() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Tree
        aria-label="Design resources"
        data={treeData}
        multiple
        defaultExpandAll
        selectedKeys={selected}
        onSelect={setSelected}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Selected keys: {selected.join(', ') || 'None'}
      </span>
    </Flex>
  );
}
