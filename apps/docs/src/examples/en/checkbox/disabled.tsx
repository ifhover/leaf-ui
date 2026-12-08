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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Unchecked</span>
      <Flex align="center" wrap>
        <Checkbox disabled>Receive project news</Checkbox>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Checked</span>
      <Flex align="center" wrap>
        <Checkbox disabled defaultChecked>
          Receive project news
        </Checkbox>
      </Flex>
    </div>
  );
}
