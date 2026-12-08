import { Flex, LinkButton } from '@ifhover/leaf-ui';
import { ExternalLink } from 'lucide-react';
import { useEffect, useState } from 'react';

export function LinkButtonStates() {
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!loading) return;
    const timer = setTimeout(() => setLoading(false), 1200);
    return () => clearTimeout(timer);
  }, [loading]);

  return (
    <Flex direction="column" gap="sm" align="start">
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api" disabled>
          Disabled link
        </LinkButton>
        <LinkButton disabled>Disabled action</LinkButton>
        <LinkButton
          loading={loading}
          icon={<ExternalLink aria-hidden="true" />}
          onClick={() => setLoading(true)}
        >
          {loading ? 'Syncing…' : 'Sync now'}
        </LinkButton>
      </Flex>
      {loading && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          Loading locks repeated clicks and prevents navigation.
        </span>
      )}
    </Flex>
  );
}
