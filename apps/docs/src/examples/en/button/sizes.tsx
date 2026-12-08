import { Button, Flex } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const options = [
  { value: 'xs', label: 'Extra small' },
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium (Default)' },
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
            <Button size={value}>Save</Button>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
