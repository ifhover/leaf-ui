import { DatePicker, Flex } from '@ifhover/leaf-ui';

export function DatePickerBasic() {
  return (
    <Flex direction="column" align="start" gap="md">
      <DatePicker aria-label="默认日期" defaultValue={new Date(2026, 9, 15)} />
      <DatePicker variant="muted" aria-label="备用日期" defaultValue={new Date(2026, 9, 15)} />
    </Flex>
  );
}
