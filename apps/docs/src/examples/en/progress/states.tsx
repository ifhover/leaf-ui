import { Flex, Progress } from '@ifhover/leaf-ui';

export function ProgressStates() {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>In progress</span>
        <Progress percent={45} aria-label="Task in progress" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Complete</span>
        <Progress percent={100} aria-label="Completed task" />
      </Flex>
      <Flex direction="column" gap="sm">
        <span style={{ color: 'var(--leaf-color-text-muted)' }}>Failed</span>
        <Progress percent={70} status="error" aria-label="Failed task" />
      </Flex>
    </Flex>
  );
}
