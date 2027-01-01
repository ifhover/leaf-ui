import { Form, FormField, InputNumber } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputNumberBasic() {
  const [value, setValue] = useState<number | null>(3);

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="数量">
        <InputNumber name="quantity" min={0} max={20} value={value} onChange={setValue} />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        当前数量：{value ?? '未填写'}
      </span>
      <FormField label="备用数量">
        <InputNumber name="spares" fieldVariant="muted" min={0} max={20} defaultValue={1} />
      </FormField>
    </Form>
  );
}
