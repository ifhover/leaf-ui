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

export function TreeStrict() {
  const [checked, setChecked] = useState<string[]>(['components']);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Tree
        aria-label="Design resources"
        data={treeData}
        checkable
        checkStrictly
        selectable={false}
        defaultExpandAll
        checkedKeys={checked}
        onCheck={setChecked}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Checked keys: {checked.join(', ') || 'None'}
      </span>
    </Flex>
  );
}
