import { Form, FormField, Input } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputClear() {
  const [value, setValue] = useState('Leaf Garden');

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="项目名称">
        <Input value={value} onChange={(event) => setValue(event.target.value)} allowClear />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        当前内容：{value || '未填写'}
      </span>
    </Form>
  );
}
