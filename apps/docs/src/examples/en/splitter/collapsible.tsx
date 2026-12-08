import { Splitter } from '@ifhover/leaf-ui';

export function SplitterCollapsible() {
  return (
    <Splitter
      style={{ height: 240 }}
      defaultSizes={[35, 65]}
      panels={[
        { key: 'left', collapsible: true, children: <span>Left panel</span> },
        { key: 'right', children: <span>Right panel</span> },
      ]}
    />
  );
}
