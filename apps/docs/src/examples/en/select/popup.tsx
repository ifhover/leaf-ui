import { Flex, Select } from '@ifhover/leaf-ui';

const options = [
  { value: 'garden', label: 'Leaf Garden Design System' },
  { value: 'studio', label: 'Leaf Studio' },
  { value: 'notes', label: 'Leaf Notes' },
];

export function SelectPopup() {
  return (
    <Flex direction="column" gap="md">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Match the field</span>
        <Select aria-label="Match the field" options={options} placeholder="Select a project" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Fit content, up to 320px</span>
        <Select
          aria-label="Fit content, up to 320px"
          popupWidth="auto"
          popupMaxWidth={320}
          options={options}
          placeholder="Select a project"
        />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Fixed 300px</span>
        <Select
          aria-label="Fixed 300px"
          popupWidth={300}
          options={options}
          placeholder="Select a project"
        />
      </Flex>
    </Flex>
  );
}
