import { Flex, TreeSelect, type TreeSelectOption } from '@ifhover/leaf-ui';

const treeOptions: readonly TreeSelectOption[] = [
  {
    value: 'design',
    label: '设计团队',
    selectable: false,
    children: [
      { value: 'visual', label: '视觉设计' },
      { value: 'product', label: '产品设计' },
      { value: 'archive', label: '归档团队', disabled: true },
    ],
  },
  {
    value: 'engineering',
    label: '研发团队',
    selectable: false,
    children: [
      { value: 'web', label: '前端开发' },
      { value: 'server', label: '服务端开发' },
    ],
  },
];

export function TreeSelectBasic() {
  return (
    <Flex direction="column" align="start" gap="md">
      <TreeSelect
        aria-label="所属团队"
        options={treeOptions}
        defaultExpandAll
        placeholder="选择所属团队"
      />
      <TreeSelect
        variant="muted"
        aria-label="协作团队"
        options={treeOptions}
        defaultExpandAll
        placeholder="选择所属团队"
      />
    </Flex>
  );
}
