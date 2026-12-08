import { Flex, LinkButton } from '@ifhover/leaf-ui';

export function LinkButtonVariants() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Primary / hover underline</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api">View details</LinkButton>
        <LinkButton>Reset filters</LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Secondary / hover darkens</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton variant="secondary" href="#api">
          Secondary link
        </LinkButton>
        <LinkButton variant="secondary">Collapse panel</LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Always underlined</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline="always" href="#api">
          Terms of service
        </LinkButton>
        <LinkButton variant="secondary" underline="always">
          Help notes
        </LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>No underline</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline={false} href="#api">
          Quiet navigation
        </LinkButton>
      </Flex>
    </div>
  );
}
