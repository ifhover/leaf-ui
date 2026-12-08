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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>主色 / 悬停下划线</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton href="#api">查看详情</LinkButton>
        <LinkButton>重置筛选</LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>次要 / 悬停变深</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton variant="secondary" href="#api">
          次要链接
        </LinkButton>
        <LinkButton variant="secondary">收起面板</LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>始终下划线</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline="always" href="#api">
          服务条款
        </LinkButton>
        <LinkButton variant="secondary" underline="always">
          帮助说明
        </LinkButton>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>无下划线</span>
      <Flex align="center" gap={16} wrap>
        <LinkButton underline={false} href="#api">
          安静导航
        </LinkButton>
      </Flex>
    </div>
  );
}
