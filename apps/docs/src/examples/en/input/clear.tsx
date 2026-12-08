import { Form, FormField, Input } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputClear() {
  const [value, setValue] = useState('Leaf Garden');

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Project name">
        <Input value={value} onChange={(event) => setValue(event.target.value)} allowClear />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Current text: {value || 'Empty'}
      </span>
    </Form>
  );
}
