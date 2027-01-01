import { Flex, LinkButton } from '@ifhover/leaf-ui';
import { ExternalLink } from 'lucide-react';

const sizes = ['xs', 'sm', 'md'] as const;

export function LinkButtonSizes() {
  return (
    <Flex align="center" gap="md" wrap>
      {sizes.map((size) => (
        <LinkButton
          key={size}
          size={size}
          href="https://ifhover.github.io/leaf-ui/"
          external
          icon={<ExternalLink aria-hidden="true" />}
        >
          Open docs
        </LinkButton>
      ))}
    </Flex>
  );
}
