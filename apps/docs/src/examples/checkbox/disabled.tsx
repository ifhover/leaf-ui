import { Checkbox, Flex } from '@ifhover/leaf-ui';

export function CheckboxDisabled() {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
        gap: 16,
        alignItems: 'center',
      }}
    >
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>未选中</span>
      <Flex align="center" wrap>
        <Checkbox disabled>接收项目动态</Checkbox>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>已选中</span>
      <Flex align="center" wrap>
        <Checkbox disabled defaultChecked>
          接收项目动态
        </Checkbox>
      </Flex>
    </div>
  );
}
