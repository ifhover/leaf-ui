import { Flex, Input, InputGroup, InputSearch, Select } from '@ifhover/leaf-ui';
import { useState } from 'react';
export function ExtensionDemo() {
  const [query, setQuery] = useState('');
  return (
    <Flex direction="column" align="stretch" gap="md">
      <label htmlFor="input-extension-1">
        Search
        <InputSearch
          id="input-extension-1"
          placeholder="Search projects"
          enterButton="Search"
          onSearch={setQuery}
        />
      </label>
      <p role="status">Search: {query || 'No search yet'}</p>
      <Flex direction="column" gap="sm" align="center">
        <span>Input group</span>
        <InputGroup aria-label="URL">
          <Select
            style={{ width: 110 }}
            defaultValue="https"
            options={[{ value: 'https', label: 'https://' }]}
          />
          <Input aria-label="Domain" placeholder="example.com" />
        </InputGroup>
      </Flex>
    </Flex>
  );
}
