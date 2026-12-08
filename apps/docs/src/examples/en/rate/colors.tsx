import { Flex, Rate } from '@ifhover/leaf-ui';

export function RateColors() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>By score</span>
      <Flex align="center" wrap>
        <Rate aria-label="Score-based colors" defaultValue={2} colorByValue />
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Fixed color</span>
      <Flex align="center" wrap>
        <Rate aria-label="Fixed color" defaultValue={2} color="#1d9bf0" />
      </Flex>
    </div>
  );
}
