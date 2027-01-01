import { DateRangePicker, Flex } from '@ifhover/leaf-ui';

export function DateRangePickerBasic() {
  return (
    <Flex direction="column" align="start" gap="md">
      <DateRangePicker aria-label="Date range" />
      <DateRangePicker variant="muted" aria-label="Comparison range" />
    </Flex>
  );
}
