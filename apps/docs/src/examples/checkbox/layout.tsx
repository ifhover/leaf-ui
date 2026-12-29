import { CheckboxGroup } from '@ifhover/leaf-ui';

export function CheckboxLayout() {
  return (
    <CheckboxGroup
      legend="通知"
      defaultValue={['邮件']}
      options={['邮件', '站内消息']}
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
