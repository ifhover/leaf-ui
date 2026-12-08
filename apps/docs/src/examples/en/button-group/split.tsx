import { Button, ButtonGroup, ButtonGroupItem, Dropdown, Flex } from '@ifhover/leaf-ui';
import { ChevronDown } from 'lucide-react';
import { useState } from 'react';

export function ButtonGroupSplit() {
  const [result, setResult] = useState('');

  return (
    <Flex direction="column" gap="sm" align="start">
      <Flex align="center" gap={12} wrap>
        <ButtonGroup variant="solid" aria-label="Save actions">
          <Button onClick={() => setResult('Saved')}>Save</Button>
          <Dropdown
            items={[
              { key: 'copy', label: 'Save a copy', onClick: () => setResult('Copy saved') },
              { key: 'draft', label: 'Save draft', onClick: () => setResult('Draft saved') },
            ]}
          >
            <Button size="icon" aria-label="More save options">
              <ChevronDown />
            </Button>
          </Dropdown>
        </ButtonGroup>
        <ButtonGroup attached={false} defaultValue="list" aria-label="Detached options">
          <ButtonGroupItem value="list">List</ButtonGroupItem>
          <ButtonGroupItem value="board">Board</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      {result && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          {result}
        </span>
      )}
    </Flex>
  );
}
