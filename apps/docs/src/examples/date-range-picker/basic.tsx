import { DateRangePicker, Flex } from '@ifhover/leaf-ui';

export function DateRangePickerBasic() {
  return (
    <Flex direction="column" align="start" gap="md">
      <DateRangePicker aria-label="日期区间" />
      <DateRangePicker variant="muted" aria-label="对比区间" />
    </Flex>
  );
}
