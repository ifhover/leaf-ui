import { Flex, LinkButton } from '@ifhover/leaf-ui';
import { ArrowRight, ExternalLink, RefreshCw } from 'lucide-react';

export function LinkButtonSizes() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Extra small (xs)</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="xs" icon={<RefreshCw aria-hidden="true" />}>
          Refresh list
        </LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Small (sm)</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton size="sm" href="#api">
          Continue setup
          <ArrowRight aria-hidden="true" />
        </LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Medium (md)</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton
          href="https://ifhover.github.io/leaf-ui/"
          external
          icon={<ExternalLink aria-hidden="true" />}
        >
          Open in new tab
        </LinkButton>
      </Flex>
    </div>
  );
}
