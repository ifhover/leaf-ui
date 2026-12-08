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
          禁用链接
        </LinkButton>
        <LinkButton disabled>禁用动作</LinkButton>
        <LinkButton
          loading={loading}
          icon={<ExternalLink aria-hidden="true" />}
          onClick={() => setLoading(true)}
        >
          {loading ? '同步中…' : '点击同步'}
        </LinkButton>
      </Flex>
      {loading && (
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          加载状态期间会锁定重复点击并暂停导航。
        </span>
      )}
    </Flex>
  );
}
