import { Splitter } from '@ifhover/leaf-ui';

export function SplitterBasic() {
  return (
    <Splitter
      style={{ height: 240 }}
      panels={[
        { key: 'left', children: <span>Left panel</span> },
        { key: 'right', children: <span>Right panel</span> },
      ]}
    />
  );
}
