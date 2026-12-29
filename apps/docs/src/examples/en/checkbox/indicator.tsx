import { Checkbox } from '@ifhover/leaf-ui';
import { Bookmark } from 'lucide-react';

export function CheckboxIndicator() {
  return (
    <Checkbox
      defaultChecked
      renderIndicator={({ checked }) => (
        <Bookmark size={18} fill={checked ? 'currentColor' : 'none'} />
      )}
    >
      Save for later
    </Checkbox>
  );
}
