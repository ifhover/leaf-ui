import { Flex, Progress } from '@ifhover/leaf-ui';

export function ProgressStates() {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>进行中</span>
        <Progress percent={45} aria-label="进行中的任务" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>已完成</span>
        <Progress percent={100} aria-label="已完成的任务" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>失败</span>
        <Progress percent={70} status="error" aria-label="失败的任务" />
      </Flex>
    </Flex>
  );
}
