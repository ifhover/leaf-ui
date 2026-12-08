import { Flex, Select } from '@ifhover/leaf-ui';

const options = [
  { value: 'garden', label: 'Leaf Garden Design System' },
  { value: 'studio', label: 'Leaf Studio' },
  { value: 'notes', label: 'Leaf Notes' },
];

export function SelectRichOptions() {
  return (
    <Select
      aria-label="选择项目"
      options={options}
      placeholder="选择项目"
      optionRender={(option) => (
        <Flex direction="column" align="stretch">
          <span style={{ fontWeight: 700 }}>{option.label}</span>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{option.value}</span>
        </Flex>
      )}
    />
  );
}
