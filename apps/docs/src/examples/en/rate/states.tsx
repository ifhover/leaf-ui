import { Flex, Rate } from '@ifhover/leaf-ui';

export function RateStates() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Read only</span>
      <Flex align="center" wrap>
        <Rate aria-label="Read-only rating" defaultValue={3} readOnly />
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Disabled</span>
      <Flex align="center" wrap>
        <Rate aria-label="Disabled rating" defaultValue={3} disabled />
      </Flex>
    </div>
  );
}
