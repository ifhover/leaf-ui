import { CheckboxGroup } from '@ifhover/leaf-ui';

export function CheckboxLayout() {
  return (
    <CheckboxGroup
      legend="Notifications"
      defaultValue={['Email']}
      options={['Email', 'In-app messages']}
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
