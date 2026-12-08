import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerVertical() {
  return (
    <Flex align="center">
      <span>Project</span>
      <Divider type="vertical" />
      <span>Team only</span>
      <Divider type="vertical" />
      <span>Updated today</span>
    </Flex>
  );
}
