import { Splitter } from '@ifhover/leaf-ui';

export function SplitterVertical() {
  return (
    <Splitter
      direction="vertical"
      style={{ height: 240 }}
      panels={[
        { key: 'top', children: <span>Top panel</span> },
        { key: 'bottom', children: <span>Bottom panel</span> },
      ]}
    />
  );
}
