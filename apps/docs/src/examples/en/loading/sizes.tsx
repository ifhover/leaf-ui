import { Flex, Loading } from '@ifhover/leaf-ui';

const sizes = ['sm', 'md', 'lg'] as const;

export function LoadingSizes() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
        gap: 32,
        alignItems: 'end',
      }}
    >
      {sizes.map((size) => (
        <Flex key={size} direction="column" align="center" justify="center" gap={12}>
          <Loading size={size} />
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{size}</span>
        </Flex>
      ))}
    </div>
  );
}
