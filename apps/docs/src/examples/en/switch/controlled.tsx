import { Flex, Switch } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SwitchControlled() {
  const [checked, setChecked] = useState(true);
  return (
    <Flex direction="column" gap="md" align="start">
      <Switch checked={checked} onChange={(event) => setChecked(event.target.checked)}>
        Receive email
      </Switch>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {checked ? 'Email notifications enabled' : 'Email notifications disabled'}
      </span>
    </Flex>
  );
}
