import { Flex, Pagination } from '@ifhover/leaf-ui';

export function PaginationVariants() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>描边（默认）</span>
        <Pagination aria-label="描边分页" total={30} defaultCurrent={2} />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>无边框</span>
        <Pagination aria-label="无边框分页" total={30} defaultCurrent={2} variant="ghost" />
      </Flex>
    </div>
  );
}
