import { Flex, Tag } from '@ifhover/leaf-ui';

export function TagBasic() {
  return (
    <Flex direction="column" gap="md">
      <Flex align="center" gap="sm" wrap>
        <Tag>Pending</Tag>
        <Tag color="info">In progress</Tag>
        <Tag color="success">Done</Tag>
      </Flex>
      <Flex align="center" gap="sm" wrap>
        <Tag variant="solid">Pending</Tag>
        <Tag variant="solid" color="info">
          In progress
        </Tag>
        <Tag variant="solid" color="success">
          Done
        </Tag>
      </Flex>
    </Flex>
  );
}
