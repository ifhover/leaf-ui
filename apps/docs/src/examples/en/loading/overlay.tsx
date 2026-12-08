import { Button, Card, Flex, Loading } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function LoadingOverlay() {
  const [spinning, setSpinning] = useState(true);
  const [edited, setEdited] = useState(false);

  return (
    <Flex direction="column" gap="md">
      <Flex>
        <Button variant="outline" onClick={() => setSpinning((value) => !value)}>
          {spinning ? 'Finish loading' : 'Start loading'}
        </Button>
      </Flex>
      <Loading spinning={spinning} tip="Loading projects">
        <Card title="Project overview">
          <Flex direction="column" gap="md">
            <span>See project progress here.</span>
            <Flex>
              <Button variant="outline" onClick={() => setEdited(true)}>
                Edit project
              </Button>
            </Flex>
            {edited && <span role="status">Project editor opened</span>}
          </Flex>
        </Card>
      </Loading>
    </Flex>
  );
}
