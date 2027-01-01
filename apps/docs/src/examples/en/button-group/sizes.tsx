import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';

const sizes = ['xs', 'sm', 'md'] as const;

export function ButtonGroupSizes() {
  return (
    <Flex direction="column" gap="md" align="center">
      {sizes.map((size) => (
        <ButtonGroup key={size} size={size} defaultValue="left" aria-label={`Alignment ${size}`}>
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
      ))}
    </Flex>
  );
}
