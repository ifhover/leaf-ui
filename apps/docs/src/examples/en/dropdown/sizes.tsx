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
        <Flex key={size} align="center" gap="md" wrap>
          <span style={{ minWidth: '4em', color: 'var(--leaf-color-text-muted)' }}>{label}</span>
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
        </Flex>
      ))}
    </Flex>
  );
}
