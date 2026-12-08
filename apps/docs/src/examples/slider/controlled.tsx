import { Button, Flex, Form, FormField, Slider } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function SliderControlled() {
  const [value, setValue] = useState(35);
  const [completed, setCompleted] = useState(35);

  return (
    <Form
      layout="vertical"
      onReset={() => {
        setValue(35);
        setCompleted(35);
      }}
    >
      <FormField label="音量" help={`当前值：${value}`}>
        <Slider
          name="volume"
          value={value}
          onChange={setValue}
          onChangeComplete={(next) => {
            if (typeof next === 'number') setCompleted(next);
          }}
        />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        已确认：{completed}
      </span>
      <Flex align="center">
        <Button type="reset" variant="outline">
          重置
        </Button>
      </Flex>
    </Form>
  );
}
