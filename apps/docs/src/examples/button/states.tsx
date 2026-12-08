import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonStates() {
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
        <Button disabled>保存</Button>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>加载</span>
      <Flex align="center" wrap>
        <Button loading>保存</Button>
      </Flex>
    </div>
  );
}
