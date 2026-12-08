import { Flex, Switch } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SwitchControlled() {
  const [checked, setChecked] = useState(true);
  return (
    <Flex direction="column" gap="md" align="start">
      <Switch checked={checked} onChange={(event) => setChecked(event.target.checked)}>
        接收邮件
      </Switch>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {checked ? '邮件通知已开启' : '邮件通知已关闭'}
      </span>
    </Flex>
  );
}
