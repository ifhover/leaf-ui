import { Button, type FileItem, FileList, Flex } from '@ifhover/leaf-ui';
import { useEffect, useState } from 'react';

export function FileListStates() {
  const [outcome, setOutcome] = useState<'done' | 'error'>();
  const [progress, setProgress] = useState<FileItem>({ status: 'ready' });

  useEffect(() => {
    if (!outcome) return;
    const limit = outcome === 'done' ? 100 : 50;
    const start = performance.now();
    let finish = 0;
    setProgress({ status: 'uploading', percent: 0 });
    const timer = window.setInterval(() => {
      const seconds = (performance.now() - start) / 1000;
      const percent = Math.min(limit, 20 * seconds + 6 * Math.sin(3 * seconds));
      setProgress({ status: 'uploading', percent });
      if (percent < limit) return;
      window.clearInterval(timer);
      finish = window.setTimeout(() => {
        setProgress({
          status: outcome,
          percent,
          error: outcome === 'error' ? 'Connection lost' : undefined,
        });
        setOutcome(undefined);
      }, 800);
    }, 500);
    return () => {
      window.clearInterval(timer);
      window.clearTimeout(finish);
    };
  }, [outcome]);

  return (
    <Flex direction="column" gap="md">
      <Flex gap="sm" wrap>
        <Button disabled={!!outcome} onClick={() => setOutcome('done')}>
          Simulate success
        </Button>
        <Button disabled={!!outcome} onClick={() => setOutcome('error')}>
          Simulate failure
        </Button>
      </Flex>
      <FileList
        items={[
          { uid: 'video', name: 'Introduction.mp4', size: 12582912, ...progress },
          { uid: 'cancelled', name: 'Backup.zip', status: 'cancelled' },
        ]}
      />
    </Flex>
  );
}
