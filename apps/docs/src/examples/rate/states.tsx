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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>只读</span>
      <Flex align="center" wrap>
        <Rate aria-label="只读评分" defaultValue={3} readOnly />
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>禁用</span>
      <Flex align="center" wrap>
        <Rate aria-label="禁用评分" defaultValue={3} disabled />
      </Flex>
    </div>
  );
}
