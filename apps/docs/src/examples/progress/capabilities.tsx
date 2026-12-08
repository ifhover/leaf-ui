import { Flex, Progress } from '@ifhover/leaf-ui';
export function Capabilities({ english = false }) {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Flex direction="column" gap="sm" align="center">
        <span>{english ? 'Segmented tasks' : '分段任务'}</span>
        <Progress
          percent={75}
          segments={[
            { key: 'a', percent: 35, color: '#1e964f' },
            { key: 'b', percent: 40, color: '#1677ff' },
          ]}
        />
      </Flex>
      <Flex direction="column" gap="sm" align="center">
        <span>{english ? 'Discrete steps' : '分步进度'}</span>
        <Progress percent={60} steps={10} />
      </Flex>
      <Flex direction="column" gap="sm" align="center">
        <span>{english ? 'Dashboard' : '仪表盘'}</span>
        <Progress type="circle" dashboard percent={65} successPercent={30} />
      </Flex>
    </Flex>
  );
}
