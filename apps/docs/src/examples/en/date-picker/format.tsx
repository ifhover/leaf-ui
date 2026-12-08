import { Button, DatePicker, Flex, Form, FormField } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function Format() {
  const [submitted, setSubmitted] = useState<string | null>(null);

  return (
    <Form
      layout="vertical"
      onSubmit={(event) => {
        event.preventDefault();
        setSubmitted(String(new FormData(event.currentTarget).get('meetingDate') ?? ''));
      }}
      onReset={() => setSubmitted(null)}
    >
      <FormField label="Meeting date">
        <DatePicker name="meetingDate" format="DD/MM/YYYY" defaultValue={new Date(2026, 9, 15)} />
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
