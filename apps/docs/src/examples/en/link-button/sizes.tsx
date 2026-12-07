import { Flex, Grid, LinkButton, Text } from '@ifhover/leaf-ui';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';

export function LinkButtonSizes() {
  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">Extra small (xs)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="xs" icon={<RefreshCw aria-hidden="true" />}>
          Refresh list
        </LinkButton>
      </Flex>
      <Text tone="muted">Small (sm)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="sm" href="#api">
          Continue setup
          <ArrowRight aria-hidden="true" />
        </LinkButton>
      </Flex>
      <Text tone="muted">Medium (md)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton
          href="https://ifhover.github.io/leaf-ui/"
          external
          icon={<ExternalLink aria-hidden="true" />}
        >
          Open in new tab
        </LinkButton>
      </Flex>
    </Grid>
  );
}
