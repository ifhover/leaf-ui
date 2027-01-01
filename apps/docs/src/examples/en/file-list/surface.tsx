import { FileList } from '@ifhover/leaf-ui';

export function FileListSurface() {
  return (
    <FileList
      data-leaf-surface="muted"
      items={[
        { uid: 'plan', name: 'Project plan.pdf', size: 1024 * 240 },
        { uid: 'data', name: 'Statistics.csv', size: 1024 * 12 },
      ]}
    />
  );
}
