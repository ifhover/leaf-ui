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

export function TreeCheckable() {
  const [checked, setChecked] = useState<string[]>(['components']);
  const [halfChecked, setHalfChecked] = useState<readonly string[]>(['design']);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Tree
        aria-label="Design resources"
        data={treeData}
        checkable
        selectable={false}
        defaultExpandAll
        checkedKeys={checked}
        onCheck={(keys, info) => {
          setChecked(keys);
          setHalfChecked(info.halfCheckedKeys);
        }}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Checked keys: {checked.join(', ') || 'None'}
      </span>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Mixed keys: {halfChecked.join(', ') || 'None'}
      </span>
    </Flex>
  );
}
