import { Flex, LinkButton } from '@ifhover/leaf-ui';

export function LinkButtonVariants() {
  return (
    <Flex align="center" gap="md" wrap>
      <LinkButton href="#api">查看 API</LinkButton>
      <LinkButton variant="secondary" href="#api">
        查看 API
      </LinkButton>
      <LinkButton underline="always" href="#api">
        查看 API
      </LinkButton>
      <LinkButton underline={false} href="#api">
        查看 API
      </LinkButton>
    </Flex>
  );
}
