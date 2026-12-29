import { RadioGroup } from '@ifhover/leaf-ui';
import { Circle, CircleCheck } from 'lucide-react';

export function RadioIndicator() {
  return (
    <RadioGroup
      label="Theme"
      defaultValue="light"
      options={[
        { value: 'light', label: 'Light' },
        { value: 'dark', label: 'Dark' },
      ]}
      renderIndicator={({ checked }) =>
        checked ? <CircleCheck size={18} /> : <Circle size={18} />
      }
    />
  );
}
