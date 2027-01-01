import { Avatar, Flex } from '@ifhover/leaf-ui';

export function AvatarFallback() {
  return (
    <Flex align="center" gap="md" wrap>
      <Avatar src="data:image/png;base64,broken" alt="Alex">
        AL
      </Avatar>
      <Avatar alt="Guest" />
    </Flex>
  );
}
