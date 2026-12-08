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
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>外层配置</span>
          <Flex align="start">
            <Button>继续</Button>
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
              <span style={{ color: 'var(--leaf-color-text-muted)' }}>内层覆盖</span>
              <Flex align="start">
                <Button>继续</Button>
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
              <span style={{ color: 'var(--leaf-color-text-muted)' }}>实例覆盖</span>
              <Flex align="start">
                <Button size="md">继续</Button>
              </Flex>
            </div>
          </div>
        </ConfigProvider>
      </div>
    </ConfigProvider>
  );
}
