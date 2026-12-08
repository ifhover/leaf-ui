import { Button, Flex, Result } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ResultStates() {
  const [created, setCreated] = useState(false);
  const [retried, setRetried] = useState(false);

  return (
    <Flex direction="column" gap="lg">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Empty</span>
        <Result
          status="empty"
          title="No projects yet"
          description="Projects you create will appear here."
          extra={
            <Button variant="solid" onClick={() => setCreated(true)}>
              Create project
            </Button>
          }
        />
        {created && <span role="status">Project created</span>}
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Success</span>
        <Result
          status="success"
          title="Project created"
          description="You can now add content to the project."
        />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Warning</span>
        <Result
          status="warning"
          title="Storage is almost full"
          description="Remove unused content to free up space."
        />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Danger</span>
        <Result
          status="danger"
          title="Publishing failed"
          description="Check your connection and try again."
          extra={<Button onClick={() => setRetried(true)}>Retry</Button>}
        />
        {retried && <span role="status">Retry completed</span>}
      </Flex>
    </Flex>
  );
}
