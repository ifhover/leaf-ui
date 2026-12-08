import { DatePicker, Flex } from '@ifhover/leaf-ui';

export function DatePickerStates() {
  return (
    <Flex direction="column" gap="md">
      <Flex direction="column" gap="sm" align="start">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Disabled</span>
        <DatePicker aria-label="Disabled" defaultValue={new Date(2026, 9, 15)} disabled />
      </Flex>
      <Flex direction="column" gap="sm" align="start">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Read-only</span>
        <DatePicker aria-label="Read-only" defaultValue={new Date(2026, 9, 15)} readOnly />
      </Flex>
      <Flex direction="column" gap="sm" align="start">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Panel selection only</span>
        <DatePicker
          aria-label="Panel selection only"
          defaultValue={new Date(2026, 9, 15)}
          inputReadOnly
        />
      </Flex>
    </Flex>
  );
}
