import { Flex, Select } from '@ifhover/leaf-ui';
import { useState } from 'react';

const options = [
  { value: 'design', label: 'Design studio' },
  { value: 'product', label: 'Product team' },
  { value: 'engineering', label: 'Engineering team' },
  { value: 'archived', label: 'Archived project', disabled: true },
];

export function SelectMultiple() {
  const [value, setValue] = useState<string[]>(['design']);
  return (
    <Flex direction="column" gap="sm">
      <Select
        aria-label="Choose teams"
        multiple
        variant="muted"
        allowClear
        options={options}
        value={value}
        onChange={setValue}
        placeholder="Select teams"
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Current values: {value.join(', ') || 'None'}
      </span>
    </Flex>
  );
}
