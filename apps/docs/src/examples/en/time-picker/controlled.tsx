import { DatePicker, Form, FormField } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function TimePickerControlled() {
  const [time, setTime] = useState<string | null>('14:30');
  return (
    <Form layout="vertical">
      <FormField label="Meeting time">
        <DatePicker
          picker="time"
          aria-label="Meeting time"
          value={time}
          onChange={setTime}
          minuteStep={15}
        />
      </FormField>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>
        15-minute steps. Current:{time || 'Not selected'}
      </span>
      <FormField label="Preserved time">
        <DatePicker
          picker="time"
          aria-label="Preserved time"
          defaultValue="08:07"
          minuteStep={15}
          allowClear={false}
        />
      </FormField>
    </Form>
  );
}
