import { Flex, Tree, type TreeNode } from '@ifhover/leaf-ui';
import { useState } from 'react';

const treeData: TreeNode[] = [
  {
    key: 'design',
    title: '设计资源',
    children: [
      { key: 'components', title: '组件规范' },
      { key: 'colors', title: '品牌颜色' },
      { key: 'archive', title: '归档资源（不可选）', disabled: true },
    ],
  },
  {
    key: 'engineering',
    title: '研发项目',
    children: [
      { key: 'web', title: '网站' },
      { key: 'mobile', title: '移动应用' },
    ],
  },
];

export function TreeMultiple() {
  const [selected, setSelected] = useState<string[]>([]);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Tree
        aria-label="设计资源"
        data={treeData}
        multiple
        defaultExpandAll
        selectedKeys={selected}
        onSelect={setSelected}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        已选节点：{selected.join(', ') || '暂无'}
      </span>
    </Flex>
  );
}
