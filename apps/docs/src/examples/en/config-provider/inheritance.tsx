import { Button, ConfigProvider, Flex } from '@ifhover/leaf-ui';

export function ConfigProviderInheritance() {
  return (
    <ConfigProvider components={{ Button: { size: 'sm' } }}>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 16,
            alignItems: 'center',
          }}
        >
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>Outer defaults</span>
          <Flex align="start">
            <Button>Continue</Button>
          </Flex>
        </div>
        <ConfigProvider components={{ Button: { size: 'xs' } }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr)', gap: 24 }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 16,
                alignItems: 'center',
              }}
            >
              <span style={{ color: 'var(--leaf-color-text-muted)' }}>Inner override</span>
              <Flex align="start">
                <Button>Continue</Button>
              </Flex>
            </div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                gap: 16,
                alignItems: 'center',
              }}
            >
              <span style={{ color: 'var(--leaf-color-text-muted)' }}>Instance override</span>
              <Flex align="start">
                <Button size="md">Continue</Button>
              </Flex>
            </div>
          </div>
        </ConfigProvider>
      </div>
    </ConfigProvider>
  );
}
