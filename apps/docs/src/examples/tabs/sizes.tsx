import { Scrollbar, Tabs } from '@ifhover/leaf-ui';
import { Fragment } from 'react';

const items = [
  { key: 'overview', label: '概览', children: '概览内容' },
  { key: 'settings', label: '设置', children: '设置内容' },
];

const sizes = [
  { value: 'sm', label: '小尺寸' },
  { value: 'md', label: '默认尺寸' },
  { value: 'lg', label: '大尺寸' },
] as const;

const appearances = [
  { value: 'line', label: '线形' },
  { value: 'card', label: '卡片' },
  { value: 'segmented', label: '分段' },
] as const;

export function TabsSizes() {
  return (
    <Scrollbar orientation="horizontal" aria-label="标签页样式与尺寸对照">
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
                aria-label={`${size.label}${appearance.label}`}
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
