import { Button, DatePicker, Flex } from '@ifhover/leaf-ui';
import { useState } from 'react';
export function DatePickerFooter() {
  const [value, setValue] = useState<Date | null>(null);
  const tomorrow = () => {
    const next = new Date();
    next.setDate(next.getDate() + 1);
    next.setHours(0, 0, 0, 0);
    setValue(next);
  };
  return (
    <Flex direction="column" gap="sm" align="start">
      <span>Custom date shortcuts</span>
      <DatePicker
        aria-label="Custom date shortcuts"
        value={value}
        onChange={setValue}
        todayText="Today"
        renderExtraFooter={
          <Button size="sm" onClick={tomorrow}>
            Tomorrow
          </Button>
        }
      />
    </Flex>
  );
}
