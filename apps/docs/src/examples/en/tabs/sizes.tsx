import { Scrollbar, Tabs } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const items = [
  { key: 'overview', label: 'Overview', children: 'Overview content' },
  { key: 'settings', label: 'Settings', children: 'Settings content' },
];

const sizes = [
  { value: 'sm', label: 'Small' },
  { value: 'md', label: 'Medium' },
  { value: 'lg', label: 'Large' },
] as const;

const appearances = [
  { value: 'line', label: 'Line' },
  { value: 'card', label: 'Card' },
  { value: 'segmented', label: 'Segmented' },
] as const;

export function TabsSizes() {
  return (
    <Scrollbar orientation="horizontal" aria-label="Tab appearance and size comparison">
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'max-content repeat(3, minmax(240px, 1fr))',
          gap: 24,
          alignItems: 'center',
        }}
      >
        <span aria-hidden="true" />
        {sizes.map((size) => (
          <span key={size.value} style={{ color: 'var(--leaf-color-text-muted)' }}>
            {size.label}
          </span>
        ))}
        {appearances.map((appearance) => (
          <Fragment key={appearance.value}>
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>{appearance.label}</span>
            {sizes.map((size) => (
              <Tabs
                key={size.value}
                aria-label={`${size.label} ${appearance.label}`}
                size={size.value}
                type={appearance.value}
                items={items}
              />
            ))}
          </Fragment>
        ))}
      </div>
    </Scrollbar>
  );
}
