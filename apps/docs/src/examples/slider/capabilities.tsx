import { Flex, Slider } from '@ifhover/leaf-ui';
export function Capabilities({ english = false }) {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <Flex direction="column" gap="sm" align="center">
        <span>
          {english ? 'Discrete marks with formatted tooltip' : '只选择指定刻度与自定义提示'}
        </span>
        <Slider
          defaultValue={25}
          step={null}
          marks={[
            { value: 0, label: '0' },
            { value: 25, label: '25' },
            { value: 60, label: '60' },
            { value: 100, label: '100' },
          ]}
          tooltip={{ formatter: (value) => `${value}%` }}
        />
      </Flex>
    </Flex>
  );
}
