import { Button, Flex } from '@ifhover/leaf-ui';
import { ArrowRight, Plus, Trash2 } from 'lucide-react';
import { Fragment } from 'react';

const options = [
  { value: 'xs', iconSize: 'icon-xs', label: 'Extra small' },
  { value: 'sm', iconSize: 'icon-sm', label: 'Small' },
  { value: 'md', iconSize: 'icon', label: 'Medium (Default)' },
] as const;

export function ButtonIcons() {
  return (
    <div
      style={{
        display: 'grid',
        gap: 16,
        alignItems: 'center',
        gridTemplateColumns: 'max-content minmax(0, 1fr)',
      }}
    >
      {options.map(({ value, iconSize, label }) => (
        <Fragment key={value}>
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{label}</span>
          <Flex align="center" gap={8} wrap>
            <Button size={value}>
              <Plus />
              New project
            </Button>
            <Button size={value} variant="outline">
              Continue
              <ArrowRight />
            </Button>
            <Button size={iconSize} variant="outline" aria-label="Add project">
              <Plus />
            </Button>
            <Button size={iconSize} variant="danger" aria-label="Delete project">
              <Trash2 />
            </Button>
          </Flex>
        </Fragment>
      ))}
    </div>
  );
}
