import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonBasic() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button>Save</Button>
      <Button variant="solid">Submit</Button>
      <Button variant="ghost">Preview</Button>
      <Button variant="danger">Delete</Button>
    </Flex>
  );
}
