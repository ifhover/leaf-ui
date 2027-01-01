import { Button, Flex, Steps } from '@ifhover/leaf-ui';
import { useState } from 'react';

const items = [{ title: 'Details' }, { title: 'Permissions' }, { title: 'Review' }];

export function StepsControlled() {
  const [current, setCurrent] = useState(1);

  return (
    <Flex direction="column" gap={20}>
      <Steps aria-label="Team setup" direction="vertical" items={items} current={current} />
      <Flex gap={8}>
        <Button disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          Previous
        </Button>
        <Button
          variant="solid"
          disabled={current === items.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          Next
        </Button>
      </Flex>
    </Flex>
  );
}
