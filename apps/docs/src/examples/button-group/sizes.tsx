import { ButtonGroup, ButtonGroupItem, Flex } from '@ifhover/leaf-ui';
import { AlignCenter, AlignLeft, AlignRight } from 'lucide-react';

const sizes = ['xs', 'sm', 'md'] as const;

export function ButtonGroupSizes() {
  return (
    <Flex direction="column" gap="md" align="center">
      {sizes.map((size) => (
        <ButtonGroup key={size} size={size} defaultValue="left" aria-label={`对齐方式 ${size}`}>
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
      ))}
    </Flex>
  );
}
