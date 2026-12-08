import { Splitter } from '@ifhover/leaf-ui';

export function SplitterCollapsible() {
  return (
    <Splitter
      style={{ height: 240 }}
      defaultSizes={[35, 65]}
      panels={[
        { key: 'left', collapsible: true, children: <span>左侧面板</span> },
        { key: 'right', children: <span>右侧面板</span> },
      ]}
    />
  );
}
