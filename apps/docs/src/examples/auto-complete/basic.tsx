import { AutoComplete, Flex, Form, FormField } from '@ifhover/leaf-ui';
import { useState } from 'react';

const options = [
  { value: 'Leaf Garden' },
  { value: 'Leaf Studio' },
  { value: 'Pine Forest' },
  { value: 'Archived Garden', disabled: true },
];

export function AutoCompleteBasic() {
  const [value, setValue] = useState('');
  const [selected, setSelected] = useState('');

  return (
    <Form layout="vertical">
      <FormField label="项目名称">
        <AutoComplete
          aria-label="项目名称"
          options={options}
          placeholder="输入 Leaf 或自由填写"
          value={value}
          onChange={setValue}
          onSelect={setSelected}
        />
      </FormField>
      <Flex direction="column" gap={8} role="status">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>输入：{value || '空'}</span>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>最近选中：{selected || '无'}</span>
      </Flex>
      <FormField label="关联项目">
        <AutoComplete variant="muted" options={options} placeholder="输入 Leaf 或自由填写" />
      </FormField>
    </Form>
  );
}
