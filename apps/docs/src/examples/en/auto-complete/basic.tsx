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
      <FormField label="Project name">
        <AutoComplete
          aria-label="Project name"
          options={options}
          placeholder="Type Leaf or enter any text"
          value={value}
          onChange={setValue}
          onSelect={setSelected}
        />
      </FormField>
      <Flex direction="column" gap={8} role="status">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Input: {value || 'Empty'}</span>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>
          Last selection: {selected || 'None'}
        </span>
      </Flex>
      <FormField label="Related project">
        <AutoComplete variant="muted" options={options} placeholder="Type Leaf or enter any text" />
      </FormField>
    </Form>
  );
}
