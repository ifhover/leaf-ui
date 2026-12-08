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
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>超小 (xs)</span>
      <Flex align="center" wrap>
        <ButtonGroup size="xs" defaultValue="left" aria-label="超小尺寸对齐">
          <ButtonGroupItem value="left" size="icon" aria-label="左对齐">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="居中">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="右对齐">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>小 (sm)</span>
      <Flex align="center" wrap>
        <ButtonGroup size="sm" defaultValue="center" aria-label="小尺寸对齐">
          <ButtonGroupItem value="left" size="icon" aria-label="左对齐">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="居中">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="右对齐">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <span style={{ color: 'var(--leaf-color-text-muted)' }}>中 (md)</span>
      <Flex align="center" wrap>
        <ButtonGroup size="md" defaultValue="right" aria-label="中尺寸对齐">
          <ButtonGroupItem value="left" size="icon" aria-label="左对齐">
            <AlignLeft />
          </ButtonGroupItem>
          <ButtonGroupItem value="center" size="icon" aria-label="居中">
            <AlignCenter />
          </ButtonGroupItem>
          <ButtonGroupItem value="right" size="icon" aria-label="右对齐">
            <AlignRight />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
    </div>
  );
}
