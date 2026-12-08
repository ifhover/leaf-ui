import { Splitter } from '@ifhover/leaf-ui';

export function SplitterVertical() {
  return (
    <Splitter
      direction="vertical"
      style={{ height: 240 }}
      panels={[
        { key: 'top', children: <span>上方面板</span> },
        { key: 'bottom', children: <span>下方面板</span> },
      ]}
    />
  );
}
