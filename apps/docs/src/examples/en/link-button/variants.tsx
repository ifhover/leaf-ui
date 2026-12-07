import { Flex, Grid, LinkButton, Text } from '@ifhover/leaf-ui';

export function LinkButtonVariants() {
  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">Primary / hover underline</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api">View details</LinkButton>
        <LinkButton>Reset filters</LinkButton>
      </Flex>
      <Text tone="muted">Secondary / hover darkens</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton variant="secondary" href="#api">
          Secondary link
        </LinkButton>
        <LinkButton variant="secondary">Collapse panel</LinkButton>
      </Flex>
      <Text tone="muted">Always underlined</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline="always" href="#api">
          Terms of service
        </LinkButton>
        <LinkButton variant="secondary" underline="always">
          Help notes
        </LinkButton>
      </Flex>
      <Text tone="muted">No underline</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline={false} href="#api">
          Quiet navigation
        </LinkButton>
      </Flex>
    </Grid>
  );
}
