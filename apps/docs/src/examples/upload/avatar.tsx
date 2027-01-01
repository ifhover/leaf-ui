import { AvatarUpload, Flex, type UploadRequest } from '@ifhover/leaf-ui';

const simulateUpload = ({ signal, onProgress }: UploadRequest) =>
  new Promise<void>((resolve, reject) => {
    let percent = 0;
    const abort = () => {
      clearInterval(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    const timer = setInterval(() => {
      percent += 10;
      if (percent < 100) {
        onProgress(percent);
        return;
      }
      clearInterval(timer);
      signal.removeEventListener('abort', abort);
      resolve();
    }, 360);
    signal.addEventListener('abort', abort, { once: true });
    if (signal.aborted) abort();
  });

export function UploadAvatar() {
  return (
    <Flex align="start" gap="md" wrap>
      <AvatarUpload maxSize={5 * 1024 * 1024} customRequest={simulateUpload} />
      <AvatarUpload variant="muted" maxSize={5 * 1024 * 1024} customRequest={simulateUpload} />
    </Flex>
  );
}
