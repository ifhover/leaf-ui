import { Flex, FormField, InputOTP } from '@ifhover/leaf-ui';
import { useState } from 'react';

export function InputOTPBasic() {
  const [value, setValue] = useState('');
  const [complete, setComplete] = useState(false);

  return (
    <Flex direction="column" align="start" gap={16}>
      <FormField layout="vertical" label="Verification code">
        <InputOTP
          aria-label="Verification code"
          value={value}
          onChange={(next) => {
            setValue(next);
            setComplete(false);
          }}
          onComplete={() => setComplete(true)}
        />
      </FormField>
      <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
        {complete ? 'Code complete' : 'Incomplete'}
      </span>
      <FormField layout="vertical" label="Backup code">
        <InputOTP variant="muted" aria-label="Backup code" />
      </FormField>
    </Flex>
  );
}
