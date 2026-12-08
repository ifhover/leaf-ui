import { DateRangePicker, Flex, type TimeRange } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DateRangePickerTime() {
  const [value, setValue] = useState<TimeRange | null>(['09:00', '18:00']);

  return (
    <Flex direction="column" gap="sm" align="start">
      <DateRangePicker aria-label="Working hours" picker="time" value={value} onChange={setValue} />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Current value: {value ? value.join(' ~ ') : 'Empty'}
      </span>
    </Flex>
  );
}
