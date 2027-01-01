import { Form, FormField, InputSearch } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputSearchDemo() {
  const [query, setQuery] = useState('');

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="搜索项目">
        <InputSearch placeholder="输入关键词" enterButton="搜索" onSearch={setQuery} />
      </FormField>
      <FormField label="搜索成员">
        <InputSearch variant="muted" placeholder="输入成员名称" onSearch={setQuery} />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        搜索内容：{query || '未搜索'}
      </span>
    </Form>
  );
}
