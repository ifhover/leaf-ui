import { ButtonGroup, ButtonGroupItem, Flex, Grid, Text } from '@ifhover/leaf-ui';
import { Bold, Italic, Underline } from 'lucide-react';
import { useState } from 'react';

export function ButtonGroupSelection() {
  const [period, setPeriod] = useState('week');
  const [formats, setFormats] = useState<string[]>(['bold']);
  const [pinned, setPinned] = useState(true);

  return (
    <Grid columns={{ xs: 1, sm: 2 }} gap={16} align="center">
      <Text tone="muted">Single (value)</Text>
      <Flex align="center" wrap>
        <ButtonGroup
          value={period}
          onValueChange={(next) => typeof next === 'string' && setPeriod(next)}
          aria-label="Period switch"
        >
          <ButtonGroupItem value="day">Day</ButtonGroupItem>
          <ButtonGroupItem value="week">Week</ButtonGroupItem>
          <ButtonGroupItem value="month">Month</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <Text tone="muted">Multiple (multiple)</Text>
      <Flex align="center" wrap>
        <ButtonGroup
          multiple
          value={formats}
          onValueChange={(next) => Array.isArray(next) && setFormats(next)}
          aria-label="Text format"
        >
          <ButtonGroupItem value="bold" size="icon" aria-label="Bold">
            <Bold />
          </ButtonGroupItem>
          <ButtonGroupItem value="italic" size="icon" aria-label="Italic">
            <Italic />
          </ButtonGroupItem>
          <ButtonGroupItem value="underline" size="icon" aria-label="Underline">
            <Underline />
          </ButtonGroupItem>
        </ButtonGroup>
      </Flex>
      <Text tone="muted">Per item (selected)</Text>
      <Flex align="center" wrap>
        <ButtonGroup aria-label="Toggle actions">
          <ButtonGroupItem selected={pinned} onClick={() => setPinned((prev) => !prev)}>
            Pin sidebar
          </ButtonGroupItem>
          <ButtonGroupItem onClick={() => setPinned(false)}>Reset</ButtonGroupItem>
        </ButtonGroup>
      </Flex>
    </Grid>
  );
}
