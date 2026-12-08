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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Disabled</span>
      <Flex align="center" wrap>
        <Button disabled>Save</Button>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Loading</span>
      <Flex align="center" wrap>
        <Button loading>Save</Button>
      </Flex>
    </div>
  );
}
