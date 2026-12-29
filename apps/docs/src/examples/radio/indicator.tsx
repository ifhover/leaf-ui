import { RadioGroup } from '@ifhover/leaf-ui';
import { Circle, CircleCheck } from 'lucide-react';

export function RadioIndicator() {
  return (
    <RadioGroup
      label="外观"
      defaultValue="light"
      options={[
        { value: 'light', label: '浅色' },
        { value: 'dark', label: '深色' },
      ]}
      renderIndicator={({ checked }) =>
        checked ? <CircleCheck size={18} /> : <Circle size={18} />
      }
    />
  );
}
