import { Button, Flex } from '@ifhover/leaf-ui';

const variants = [
  { variant: 'outline', text: '保存' },
  { variant: 'solid', text: '提交' },
  { variant: 'ghost', text: '预览' },
  { variant: 'danger', text: '删除' },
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
