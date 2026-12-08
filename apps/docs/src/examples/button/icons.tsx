import { Button, Flex } from '@ifhover/leaf-ui';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { Fragment } from 'react';

const options = [
  { value: 'xs', iconSize: 'icon-xs', label: '超小' },
  { value: 'sm', iconSize: 'icon-sm', label: '小' },
  { value: 'md', iconSize: 'icon', label: '中（默认）' },
] as const;

export function ButtonIcons() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        alignItems: 'center',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
      }}
    >
      {options.map(({ value, iconSize, label }) => (
        <Fragment key={value}>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Flex align="center" gap={8} wrap>
            <Button size={value}>
              <Plus />
              新建项目
            </Button>
            <Button size={value} variant="outline">
              继续下一步
              <ArrowRight />
            </Button>
            <Button size={iconSize} variant="outline" aria-label="添加项目">
              <Plus />
            </Button>
            <Button size={iconSize} variant="danger" aria-label="删除项目">
              <Trash2 />
            </Button>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
