import { DateRangePicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';
export function TimeRangePickerBasic() {
  const [value, setValue] = useState<import('@ifhover/leaf-ui').TimeRange | null>([
    '09:00',
    '18:00',
  ]);
  return (
    <Flex direction="column" align="stretch" gap="md">
      <DateRangePicker picker="time" value={value} onChange={setValue} />
      <output>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>{value?.join(' ~ ') || '—'}</span>
      </output>
    </Flex>
  );
}
