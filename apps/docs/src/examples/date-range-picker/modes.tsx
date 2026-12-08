import { DateRangePicker, Flex } from '@ifhover/leaf-ui';

const labels = {
  year: '年份区间',
  quarter: '季度区间',
  month: '月份区间',
  week: '周区间',
} as const;

export function DateRangePickerModes() {
  return (
    <Flex direction="column" gap="md">
      {(['year', 'quarter', 'month', 'week'] as const).map((picker) => (
        <Flex key={picker} direction="column" gap="sm" align="start">
          <span style={{ color: 'var(--leaf-color-text-muted)' }}>{labels[picker]}</span>
          <DateRangePicker aria-label={labels[picker]} picker={picker} />
        </Flex>
      ))}
    </Flex>
  );
}
