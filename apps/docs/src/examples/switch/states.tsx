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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>禁用</span>
      <Flex align="center" wrap>
        <Switch disabled defaultChecked>
          开启通知
        </Switch>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>加载</span>
      <Flex align="center" wrap>
        <Switch loading defaultChecked>
          开启通知
        </Switch>
      </Flex>
    </div>
  );
}
