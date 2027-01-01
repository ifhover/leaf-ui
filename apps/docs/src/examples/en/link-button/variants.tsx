import { Flex, LinkButton } from '@ifhover/leaf-ui';

export function LinkButtonVariants() {
  return (
    <Flex align="center" gap="md" wrap>
      <LinkButton href="#api">View API</LinkButton>
      <LinkButton variant="secondary" href="#api">
        View API
      </LinkButton>
      <LinkButton underline="always" href="#api">
        View API
      </LinkButton>
      <LinkButton underline={false} href="#api">
        View API
      </LinkButton>
    </Flex>
  );
}
