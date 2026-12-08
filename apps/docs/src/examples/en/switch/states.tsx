import { Flex, Switch } from '@ifhover/leaf-ui';

export function SwitchStates() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Disabled</span>
      <Flex align="center" wrap>
        <Switch disabled defaultChecked>
          Enable notifications
        </Switch>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Loading</span>
      <Flex align="center" wrap>
        <Switch loading defaultChecked>
          Enable notifications
        </Switch>
      </Flex>
    </div>
  );
}
