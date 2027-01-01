import { Form, FormField, InputNumber } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputNumberBasic() {
  const [value, setValue] = useState<number | null>(3);

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Quantity">
        <InputNumber name="quantity" min={0} max={20} value={value} onChange={setValue} />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Quantity: {value ?? 'Empty'}
      </span>
      <FormField label="Spare quantity">
        <InputNumber name="spares" fieldVariant="muted" min={0} max={20} defaultValue={1} />
      </FormField>
    </Form>
  );
}
