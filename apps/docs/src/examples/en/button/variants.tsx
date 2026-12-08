import { Button, Flex } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const options = [
  { value: 'outline', label: 'Outline', text: 'Save' },
  { value: 'solid', label: 'Solid', text: 'Save' },
  { value: 'ghost', label: 'Ghost', text: 'Save' },
  { value: 'danger', label: 'Danger', text: 'Delete' },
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
