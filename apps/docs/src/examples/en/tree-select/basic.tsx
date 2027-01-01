import { Flex, TreeSelect, type TreeSelectOption } from '@ifhover/leaf-ui';

const treeOptions: readonly TreeSelectOption[] = [
  {
    value: 'design',
    label: 'Design team',
    selectable: false,
    children: [
      { value: 'visual', label: 'Visual design' },
      { value: 'product', label: 'Product design' },
      { value: 'archive', label: 'Archived team', disabled: true },
    ],
  },
  {
    value: 'engineering',
    label: 'Engineering team',
    selectable: false,
    children: [
      { value: 'web', label: 'Frontend development' },
      { value: 'server', label: 'Backend development' },
    ],
  },
];

export function TreeSelectBasic() {
  return (
    <Flex direction="column" align="start" gap="md">
      <TreeSelect
        aria-label="Team"
        options={treeOptions}
        defaultExpandAll
        placeholder="Select a team"
      />
      <TreeSelect
        variant="muted"
        aria-label="Collaborating team"
        options={treeOptions}
        defaultExpandAll
        placeholder="Select a team"
      />
    </Flex>
  );
}
