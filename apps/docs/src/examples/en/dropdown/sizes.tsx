import { Button, Dropdown, Flex } from '@ifhover/leaf-ui';
import { ChevronDown, Copy, Pencil } from 'lucide-react';

const sizes = [
  { size: 'sm', label: 'Small' },
  { size: 'md', label: 'Default' },
  { size: 'lg', label: 'Large' },
] as const;

export function DropdownSizes() {
  return (
    <Flex direction="column" gap="md">
      {sizes.map(({ size, label }) => (
        <fieldset key={size} aria-label={label} style={{ border: 0, margin: 0, padding: 0 }}>
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
              gap: '8px',
              alignItems: 'center',
            }}
          >
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
            <Dropdown
              size={size}
              items={[
                { key: 'edit', label: 'Edit', icon: <Pencil /> },
                { key: 'copy', label: 'Copy link', icon: <Copy />, extra: 'Ctrl C' },
              ]}
            >
              <Button variant="outline">
                More actions
                <ChevronDown />
              </Button>
            </Dropdown>
          </div>
        </fieldset>
      ))}
    </Flex>
  );
}
