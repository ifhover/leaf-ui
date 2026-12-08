import { Button, Flex } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const options = [
  { value: 'xs', label: '超小' },
  { value: 'sm', label: '小' },
  { value: 'md', label: '中（默认）' },
] as const;

export function ButtonSizes() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        alignItems: 'center',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
      }}
    >
      {options.map(({ value, label }) => (
        <Fragment key={value}>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Flex align="center" wrap>
            <Button size={value}>保存</Button>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
