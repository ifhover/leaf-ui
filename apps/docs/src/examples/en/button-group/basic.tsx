import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ButtonGroupBasic() {
  const [action, setAction] = useState('');

  return (
    <Flex direction="column" gap="sm" align="start">
      <ButtonGroup aria-label="Step actions">
        <ButtonGroupItem onClick={() => setAction('Previous')}>Previous</ButtonGroupItem>
        <ButtonGroupItem onClick={() => setAction('Reset')}>Reset</ButtonGroupItem>
        <ButtonGroupItem onClick={() => setAction('Next')}>Next</ButtonGroupItem>
      </ButtonGroup>
      {action && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Triggered: {action}
        </span>
      )}
    </Flex>
  );
}
