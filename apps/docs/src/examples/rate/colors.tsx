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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>按评分</span>
      <Flex align="center" wrap>
        <Rate aria-label="按评分配色" defaultValue={2} colorByValue />
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>固定颜色</span>
      <Flex align="center" wrap>
        <Rate aria-label="固定配色" defaultValue={2} color="#1d9bf0" />
      </Flex>
    </div>
  );
}
