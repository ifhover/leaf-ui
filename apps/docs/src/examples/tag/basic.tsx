import { Flex, Tag } from '@ifhover/leaf-ui';

export function TagBasic() {
  return (
    <Flex direction="column" gap="md">
      <Flex align="center" gap="sm" wrap>
        <Tag>待处理</Tag>
        <Tag color="info">进行中</Tag>
        <Tag color="success">已完成</Tag>
      </Flex>
      <Flex align="center" gap="sm" wrap>
        <Tag variant="solid">待处理</Tag>
        <Tag variant="solid" color="info">
          进行中
        </Tag>
        <Tag variant="solid" color="success">
          已完成
        </Tag>
      </Flex>
    </Flex>
  );
}
