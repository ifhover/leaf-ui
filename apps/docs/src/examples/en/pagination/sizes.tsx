import { Flex, Pagination } from '@ifhover/leaf-ui';

export function PaginationSizes() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Small</span>
        <Pagination aria-label="Small pagination" total={30} defaultCurrent={2} size="sm" />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Medium (default)</span>
        <Pagination aria-label="Medium pagination" total={30} defaultCurrent={2} size="md" />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Large</span>
        <Pagination aria-label="Large pagination" total={30} defaultCurrent={2} size="lg" />
      </Flex>
    </div>
  );
}
