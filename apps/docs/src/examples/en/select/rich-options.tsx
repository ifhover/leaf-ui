import { Flex, Select } from '@ifhover/leaf-ui';

const options = [
  { value: 'garden', label: 'Leaf Garden Design System' },
  { value: 'studio', label: 'Leaf Studio' },
  { value: 'notes', label: 'Leaf Notes' },
];

export function SelectRichOptions() {
  return (
    <Select
      aria-label="Choose a project"
      options={options}
      placeholder="Select a project"
      optionRender={(option) => (
        <Flex direction="column" align="stretch">
          <span style={{ fontWeight: 700 }}>{option.label}</span>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{option.value}</span>
        </Flex>
      )}
    />
  );
}
