import { Flex, Grid, LinkButton, Text } from '@ifhover/leaf-ui';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';

export function LinkButtonSizes() {
  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">超小 (xs)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="xs" icon={<RefreshCw aria-hidden="true" />}>
          刷新列表
        </LinkButton>
      </Flex>
      <Text tone="muted">小 (sm)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="sm" href="#api">
          继续配置
          <ArrowRight aria-hidden="true" />
        </LinkButton>
      </Flex>
      <Text tone="muted">中 (md)</Text>
      <Flex align="center" gap={16} wrap>
        <LinkButton
          href="https://ifhover.github.io/leaf-ui/"
          external
          icon={<ExternalLink aria-hidden="true" />}
        >
          新标签页打开
        </LinkButton>
      </Flex>
    </Grid>
  );
}
