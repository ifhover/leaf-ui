import { ButtonGroup, ButtonGroupItem, Flex, Grid, Text } from '@ifhover/leaf-ui';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';

export function ButtonGroupSizes() {
  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">超小 (xs)</Text>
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
      <Text tone="muted">小 (sm)</Text>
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
      <Text tone="muted">中 (md)</Text>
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
    </Grid>
  );
}
