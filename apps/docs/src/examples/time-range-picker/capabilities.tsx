import { DateRangePicker, Flex } from '@ifhover/leaf-ui';
export function Capabilities({ english = false }) {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <span>{english ? 'Business hours for both endpoints' : '开始与结束均限制在营业时间'}</span>
      <DateRangePicker
        picker="time"
        defaultValue={['09:00', '17:30']}
        minTime="09:00"
        maxTime="18:00"
        use12Hours
        minuteStep={15}
      />
    </Flex>
  );
}
