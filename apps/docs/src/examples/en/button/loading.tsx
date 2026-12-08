import { Button, Flex } from '@ifhover/leaf-ui';
import { useEffect, useRef, useState } from 'react';

export function ButtonLoading() {
  const [status, setStatus] = useState<'idle' | 'loading' | 'saved'>('idle');
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => () => clearTimeout(timer.current), []);

  function save() {
    clearTimeout(timer.current);
    setStatus('loading');
    // This example simulates a request; replace it with your application request.
    timer.current = setTimeout(() => setStatus('saved'), 1200);
  }

  return (
    <Flex direction="column" gap="md" align="start">
      <Flex gap="sm" wrap align="center">
        <Button loading={status === 'loading'} onClick={save}>
          {status === 'saved' ? 'Save again' : 'Save changes'}
        </Button>
        <Button loading={status === 'loading'} loadingMode="inline" onClick={save}>
          {status === 'saved' ? 'Save again' : 'Save changes'}
        </Button>
      </Flex>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {status === 'saved' ? 'Changes saved' : 'Not saved yet'}
      </span>
    </Flex>
  );
}
