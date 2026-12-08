import { Button, DatePicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

const initialDate = new Date(2026, 9, 15);

export function DatePickerControlled() {
  const [value, setValue] = useState<Date | null>(initialDate);
  const [dateString, setDateString] = useState('2026-10-15');

  return (
    <Flex direction="column" gap="sm" align="start">
      <DatePicker
        aria-label="Deadline"
        value={value}
        onChange={(next, text) => {
          setValue(next);
          setDateString(text);
        }}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Callback text: {dateString || 'Empty string'}
      </span>
      <Button
        onClick={() => {
          setValue(initialDate);
          setDateString('2026-10-15');
        }}
      >
        Reset
      </Button>
    </Flex>
  );
}
