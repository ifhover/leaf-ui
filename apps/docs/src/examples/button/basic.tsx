import { Button, Flex } from '@ifhover/leaf-ui';

export function ButtonBasic() {
  return (
    <Flex align="center" gap="md" wrap>
      <Button>保存</Button>
      <Button variant="solid">提交</Button>
      <Button variant="ghost">预览</Button>
      <Button variant="danger">删除</Button>
    </Flex>
  );
}
