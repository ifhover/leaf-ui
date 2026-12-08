import { Flex, Pagination } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function PaginationControlled() {
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10 });

  return (
    <Flex direction="column" gap={16}>
      <Pagination
        total={240}
        {...pagination}
        showTotal={(total, [start, end]) => `${start}-${end} / ${total} 条`}
        showSizeChanger
        showQuickJumper
        onChange={(current, pageSize) => setPagination({ current, pageSize })}
      />
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        第 {pagination.current} 页，每页 {pagination.pageSize} 条
      </span>
    </Flex>
  );
}
