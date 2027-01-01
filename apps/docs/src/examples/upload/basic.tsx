import { Flex, Upload } from '@ifhover/leaf-ui';

export function UploadBasic() {
  return (
    <Flex direction="column" gap="md">
      <Upload />
      <Upload variant="muted" />
    </Flex>
  );
}
