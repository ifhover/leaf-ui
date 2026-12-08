import { ConfigProvider, Flex, FormField, Input, Slider } from '@ifhover/leaf-ui';
import { Fragment, useState } from 'react';

export function ConfigProviderSizes() {
  const [height, setHeight] = useState(36);
  return (
    <Flex direction="column" gap="lg">
      <FormField label="Base height">
        <Slider min={28} max={44} value={height} onChange={setHeight} showValue={false} />
      </FormField>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Current height: {height}px</span>
      <ConfigProvider theme={{ controlHeight: height }}>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
            gap: 16,
            alignItems: 'center',
          }}
        >
          {(
            [
              ['sm', 'Small'],
              ['md', 'Medium'],
              ['lg', 'Large'],
            ] as const
          ).map(([size, label]) => (
            <Fragment key={size}>
              <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
              <Flex align="start">
                <Input size={size} aria-label={label} defaultValue={label} style={{ width: 160 }} />
              </Flex>
            </Fragment>
          ))}
        </div>
      </ConfigProvider>
    </Flex>
  );
}
