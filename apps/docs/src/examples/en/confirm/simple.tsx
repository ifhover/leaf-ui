import { Button, Flex, useConfirm } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ConfirmSimple() {
  const { confirm } = useConfirm();
  const [result, setResult] = useState('');
  return (
    <Flex direction="column" align="start" gap="md">
      <Button
        onClick={async () => {
          const accepted = await confirm({
            title: 'Save changes?',
            children: 'The new settings will take effect immediately.',
            confirmText: 'Save',
            cancelText: 'Keep editing',
          });
          setResult(accepted ? 'Changes saved' : 'Save cancelled');
        }}
      >
        Save changes
      </Button>
      {result && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          {result}
        </span>
      )}
    </Flex>
  );
}
