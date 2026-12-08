import { Button, Card, CardTitle, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function ContentRegion() {
  const [saved, setSaved] = useState(false);
  return (
    <Flex direction="column" gap="lg">
      <CardTitle level={2} size="lg" description="Maintain project notes and delivery resources.">
        Project resources
      </CardTitle>
      <Card title="Release notes">
        <Flex direction="column" gap="md">
          <span>This update includes component usage and integration notes.</span>
          <Flex align="center" justify="space-between" gap="sm" wrap>
            <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
              {saved ? 'Saved' : 'Unsaved changes'}
            </span>
            <Button variant="solid" onClick={() => setSaved(true)}>
              Save changes
            </Button>
          </Flex>
        </Flex>
      </Card>
    </Flex>
  );
}
