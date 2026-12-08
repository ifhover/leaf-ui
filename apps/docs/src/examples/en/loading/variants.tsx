import { Flex, Loading } from '@ifhover/leaf-ui';

const variants = [
  'spinner',
  'ring',
  'dual',
  'orbit',
  'chase',
  'dots',
  'wave',
  'bars',
  'pulse',
  'grid',
  'blocks',
  'flip',
] as const;

export function LoadingVariants() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
        rowGap: 32,
        columnGap: 36,
        alignItems: 'center',
      }}
    >
      {variants.map((variant) => (
        <Flex key={variant} direction="column" align="center" justify="center" gap={12}>
          <Loading variant={variant} />
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{variant}</span>
        </Flex>
      ))}
    </div>
  );
}
