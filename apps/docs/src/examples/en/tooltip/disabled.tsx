import { Button, Flex, Tooltip } from '@ifhover/leaf-ui';

const states = [
  { disabled: false, label: 'Default' },
  { disabled: true, label: 'Disabled tooltip' },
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
              <Tooltip content="Save changes to the current project" disabled={disabled}>
                <Button variant="outline">Save</Button>
              </Tooltip>
            </Flex>
          </div>
        </fieldset>
      ))}
    </Flex>
  );
}
