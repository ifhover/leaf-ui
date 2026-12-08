import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';

export function ButtonGroupSizes() {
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
      <Flex align="center" wrap>
        <ButtonGroup size="xs" defaultValue="left" aria-label="Extra small alignment">
          <ButtonGroupItem value="left" size="icon" aria-label="Align left">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="Align center">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="Align right">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Small (sm)</span>
      <Flex align="center" wrap>
        <ButtonGroup size="sm" defaultValue="center" aria-label="Small alignment">
          <ButtonGroupItem value="left" size="icon" aria-label="Align left">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="Align center">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="Align right">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>Medium (md)</span>
      <Flex align="center" wrap>
        <ButtonGroup size="md" defaultValue="right" aria-label="Medium alignment">
          <ButtonGroupItem value="left" size="icon" aria-label="Align left">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="Align center">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="Align right">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
    </div>
  );
}
