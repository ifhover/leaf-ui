import { Button, Flex } from '@ifhover/leaf-ui';

const variants = [
  { variant: 'outline', text: 'Save' },
  { variant: 'solid', text: 'Submit' },
  { variant: 'ghost', text: 'Preview' },
  { variant: 'danger', text: 'Delete' },
] as const;

export function ButtonVariants() {
  return (
    <Flex gap="lg" justify="center" wrap>
      {variants.map(({ variant, text }) => (
        <Flex key={variant} direction="column" align="center" gap="sm">
          <Button variant={variant}>{text}</Button>
          <code>variant="{variant}"</code>
        </Flex>
      ))}
    </Flex>
  );
}
