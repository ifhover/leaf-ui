import { Flex, Pagination } from '@ifhover/leaf-ui';

export function PaginationVariants() {
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 16 }}>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Outline (default)</span>
        <Pagination aria-label="Outline pagination" total={30} defaultCurrent={2} />
      </Flex>
      <Flex direction="column" gap={8}>
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Ghost</span>
        <Pagination aria-label="Ghost pagination" total={30} defaultCurrent={2} variant="ghost" />
      </Flex>
    </div>
  );
}
