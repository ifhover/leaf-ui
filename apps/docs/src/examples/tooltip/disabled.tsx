import { Button, Flex, Tooltip } from '@ifhover/leaf-ui';

const states = [
  { disabled: false, label: '默认' },
  { disabled: true, label: '禁用提示' },
];

export function TooltipDisabled() {
  return (
    <Flex direction="column" gap="md">
      {states.map(({ disabled, label }) => (
        <fieldset key={label} aria-label={label} style={{ border: 0, margin: 0, padding: 0 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
            <Flex align="start">
              <Tooltip content="保存当前项目的修改" disabled={disabled}>
                <Button variant="outline">保存</Button>
              </Tooltip>
            </Flex>
          </div>
        </fieldset>
      ))}
    </Flex>
  );
}
