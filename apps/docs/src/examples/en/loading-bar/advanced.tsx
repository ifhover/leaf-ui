import { Button, Flex, LoadingBar } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function LoadingBarProgress() {
  const [progress, setProgress] = useState<number>();

  return (
    <Flex direction="column" gap="md" align="start">
      <LoadingBar active={progress !== undefined} progress={progress} />
      <Flex wrap align="center" gap="md">
        <Button variant="outline" onClick={() => setProgress(40)}>
          Set to 40%
        </Button>
        <Button variant="outline" onClick={() => setProgress(70)}>
          Set to 70%
        </Button>
        <Button disabled={progress === undefined} onClick={() => setProgress(undefined)}>
          Finish
        </Button>
      </Flex>
      <span role="status">
        {progress === undefined ? 'Loading bar is hidden' : `Current progress: ${progress}%`}
      </span>
    </Flex>
  );
}
