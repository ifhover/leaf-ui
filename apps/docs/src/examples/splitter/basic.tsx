import { Splitter } from '@ifhover/leaf-ui';

export function SplitterBasic() {
  return (
    <Splitter
      style={{ height: 240 }}
      panels={[
        { key: 'left', children: <span>左侧面板</span> },
        { key: 'right', children: <span>右侧面板</span> },
      ]}
    />
  );
}
