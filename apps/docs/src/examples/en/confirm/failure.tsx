import { Button, Flex, useConfirm } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ConfirmFailure() {
  const { confirm } = useConfirm();
  const [result, setResult] = useState('');
  return (
    <Flex direction="column" align="start" gap="md">
      <Button
        onClick={async () => {
          setResult('');
          const accepted = await confirm({
            type: 'warning',
            title: 'Submit configuration changes?',
            children: 'This action fails so the dialog closes and opens a failure notice.',
            onConfirm: async () => {
              await new Promise<void>((resolve) => setTimeout(resolve, 600));
              throw new Error('Unable to reach the server. Check your connection and try again.');
            },
          });
          setResult(accepted ? 'Changes submitted' : 'Action failed or cancelled');
        }}
      >
        Submit (simulate failure)
      </Button>
      {result && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          {result}
        </span>
      )}
    </Flex>
  );
}
