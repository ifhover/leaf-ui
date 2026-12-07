import { ButtonGroup, ButtonGroupItem, Flex, Grid, Text } from '@ifhover/leaf-ui';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';

export function ButtonGroupSizes() {
  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">Extra small (xs)</Text>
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
      <Text tone="muted">Small (sm)</Text>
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
      <Text tone="muted">Medium (md)</Text>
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
    </Grid>
  );
}
