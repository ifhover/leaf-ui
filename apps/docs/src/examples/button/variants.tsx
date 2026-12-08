import { Button, Flex } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const options = [
  { value: 'outline', label: '描边', text: '保存' },
  { value: 'solid', label: '实底', text: '保存' },
  { value: 'ghost', label: '浅底', text: '保存' },
  { value: 'danger', label: '危险', text: '删除' },
] as const;

export function ButtonVariants() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      {options.map(({ value, label, text }) => (
        <Fragment key={value}>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Flex align="center" wrap>
            <Button variant={value}>{text}</Button>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
