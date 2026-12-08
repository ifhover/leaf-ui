import { ConfigProvider, Flex, Loading } from '@ifhover/leaf-ui';

export function LoadingDefaultVariant() {
  return (
    <ConfigProvider components={{ Loading: { variant: 'dots' } }}>
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
          gap: 32,
          alignItems: 'center',
        }}
      >
        <Flex direction="column" align="center" justify="center" gap={12}>
          <Loading />
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>全局默认（dots）</span>
        </Flex>
        <Flex direction="column" align="center" justify="center" gap={12}>
          <Loading variant="ring" />
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>单独覆盖（ring）</span>
        </Flex>
      </div>
    </ConfigProvider>
  );
}
