import { Button, Flex, FormField, Rate } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function RateControlled() {
  const [value, setValue] = useState(3);

  return (
    <Flex direction="column" align="start" gap="md">
      <FormField label="项目评分" layout="vertical">
        <Rate value={value} onChange={setValue} />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        当前评分：{value}
      </span>
      <Button variant="outline" onClick={() => setValue(3)}>
        重置
      </Button>
    </Flex>
  );
}
