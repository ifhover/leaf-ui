import { Divider, Flex } from '@ifhover/leaf-ui';

export function DividerVertical() {
  return (
    <Flex align="center">
      <span>项目资料</span>
      <Divider type="vertical" />
      <span>团队可见</span>
      <Divider type="vertical" />
      <span>今日更新</span>
    </Flex>
  );
}
