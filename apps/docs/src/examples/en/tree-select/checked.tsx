import { Flex, TreeSelect } from '@ifhover/leaf-ui';
import { useState } from 'react';

const options = [
  {
    value: 'design',
    label: 'Design team',
    children: [
      { value: 'visual', label: 'Visual design' },
      { value: 'product', label: 'Product design' },
    ],
  },
  {
    value: 'engineering',
    label: 'Engineering team',
    children: [
      { value: 'web', label: 'Frontend' },
      { value: 'server', label: 'Backend' },
    ],
  },
];

export function TreeSelectChecks() {
  const [children, setChildren] = useState<readonly string[]>(['visual', 'product']);
  const [parents, setParents] = useState<readonly string[]>(['design']);
  return (
    <Flex direction="column" gap="md">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Output child values</span>
        <TreeSelect
          aria-label="Output child values"
          treeCheckable
          options={options}
          value={children}
          onChange={setChildren}
          defaultExpandAll
        />
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Callback values: {children.join(', ') || 'None'}
        </span>
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Consolidate parent values</span>
        <TreeSelect
          aria-label="Consolidate parent values"
          treeCheckable
          showCheckedStrategy="parent"
          options={options}
          value={parents}
          onChange={setParents}
          defaultExpandAll
        />
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Callback values: {parents.join(', ') || 'None'}
        </span>
      </Flex>
    </Flex>
  );
}
