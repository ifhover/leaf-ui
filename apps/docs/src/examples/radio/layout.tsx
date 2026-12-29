import { RadioGroup } from '@ifhover/leaf-ui';

export function RadioLayout() {
  return (
    <RadioGroup
      label="发送频率"
      defaultValue="daily"
      options={[
        { value: 'daily', label: '每日' },
        { value: 'weekly', label: '每周' },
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
