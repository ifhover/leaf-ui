import { RadioGroup } from '@ifhover/leaf-ui';

export function RadioLayout() {
  return (
    <RadioGroup
      label="Delivery"
      defaultValue="daily"
      options={[
        { value: 'daily', label: 'Daily' },
        { value: 'weekly', label: 'Weekly' },
      ]}
      render={({ indicator, label, checked }) => (
        <span
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            fontWeight: checked ? 600 : 400,
          }}
        >
          {label}
          {indicator}
        </span>
      )}
    />
  );
}
