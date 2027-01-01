import { Form, FormField, InputSearch } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputSearchDemo() {
  const [query, setQuery] = useState('');

  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Search projects">
        <InputSearch placeholder="Enter a keyword" enterButton="Search" onSearch={setQuery} />
      </FormField>
      <FormField label="Search members">
        <InputSearch variant="muted" placeholder="Enter a name" onSearch={setQuery} />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        Search: {query || 'No search yet'}
      </span>
    </Form>
  );
}
