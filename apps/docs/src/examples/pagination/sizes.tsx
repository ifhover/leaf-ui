import { Flex, Pagination } from '@ifhover/leaf-ui';

export function PaginationSizes() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>小</span>
        <Pagination aria-label="小尺寸分页" total={30} defaultCurrent={2} size="sm" />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>中（默认）</span>
        <Pagination aria-label="中尺寸分页" total={30} defaultCurrent={2} size="md" />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>大</span>
        <Pagination aria-label="大尺寸分页" total={30} defaultCurrent={2} size="lg" />
      </Flex>
    </div>
  );
}
