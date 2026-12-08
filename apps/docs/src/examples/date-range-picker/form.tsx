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
      <FormField label="报表周期">
        <DateRangePicker
          name="reportingRange"
          format="DD/MM/YYYY"
          defaultValue={[new Date(2026, 9, 5), new Date(2026, 9, 9)]}
        />
      </FormField>
      <Flex align="center" gap="md">
        <Button type="submit">提交</Button>
        <Button type="reset">重置</Button>
      </Flex>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        FormData：{submitted === null ? '尚未提交' : JSON.stringify(submitted)}
      </span>
    </Form>
  );
}
