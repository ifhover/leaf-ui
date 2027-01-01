import { Button, Flex, Steps } from '@ifhover/leaf-ui';
import { useState } from 'react';

const items = [{ title: '基本信息' }, { title: '访问权限' }, { title: '确认创建' }];

export function StepsControlled() {
  const [current, setCurrent] = useState(1);

  return (
    <Flex direction="column" gap={20}>
      <Steps aria-label="团队设置" direction="vertical" items={items} current={current} />
      <Flex gap={8}>
        <Button disabled={current === 0} onClick={() => setCurrent(current - 1)}>
          上一步
        </Button>
        <Button
          variant="solid"
          disabled={current === items.length - 1}
          onClick={() => setCurrent(current + 1)}
        >
          下一步
        </Button>
      </Flex>
    </Flex>
  );
}
