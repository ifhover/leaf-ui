import { Button, DateRangePicker, Flex, Form, FormField } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function DateRangePickerForm() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <Form
      layout="vertical"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('reportingRange') ?? ''));
      }}
      onReset={() => setSubmitted(null)}
    >
      <FormField label="Reporting period">
        <DateRangePicker
          name="reportingRange"
          format="DD/MM/YYYY"
          defaultValue={[new Date(2026, 9, 5), new Date(2026, 9, 9)]}
        />
      </FormField>
      <Flex align="center" gap="md">
        <Button type="submit">Submit</Button>
        <Button type="reset">Reset</Button>
      </Flex>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        FormData: {submitted === null ? 'Not submitted' : JSON.stringify(submitted)}
      </span>
    </Form>
  );
}
