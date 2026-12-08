import { DatePicker, Flex } from '@ifhover/leaf-ui';

export function DatePickerCard() {
  return (
    <Flex direction="column" gap="md">
      <Flex direction="column" gap="sm" align="start">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>日期</span>
        <DatePicker aria-label="日期" panelVariant="card" defaultValue={new Date(2026, 9, 15)} />
      </Flex>
      <Flex direction="column" gap="sm" align="start">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>时间</span>
        <DatePicker aria-label="时间" picker="time" panelVariant="card" defaultValue="10:30" />
      </Flex>
    </Flex>
  );
}
