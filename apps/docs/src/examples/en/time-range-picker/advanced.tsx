import { DateRangePicker, Flex } from '@ifhover/leaf-ui';

export function TimeRangePickerOptions() {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>12-hour clock with seconds</span>
      <DateRangePicker
        picker="time"
        use12Hours
        showSeconds
        defaultValue={['09:30:00', '17:45:00']}
      />
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Allow an overnight range</span>
      <DateRangePicker picker="time" allowOvernight defaultValue={['22:00', '06:00']} />
    </Flex>
  );
}
