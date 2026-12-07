import { Button, Card, Flex, LinkButton, Text } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function CardActions() {
  const [saved, setSaved] = useState(false);

  return (
    <Card
      title="项目资料"
      extra={
        <LinkButton disabled={!saved} onClick={() => setSaved(false)}>
          重置
        </LinkButton>
      }
      footer={
        <Flex justify="end" gap="sm">
          <Button variant="outline" disabled={!saved} onClick={() => setSaved(false)}>
            撤销
          </Button>
          <Button variant="solid" disabled={saved} onClick={() => setSaved(true)}>
            保存
          </Button>
        </Flex>
      }
    >
      <Text role="status">{saved ? '修改已保存。' : '有尚未保存的修改。'}</Text>
    </Card>
  );
}
