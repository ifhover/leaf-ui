import { Collapse } from '@ifhover/leaf-ui';
import { Bell, Shield, Sparkles } from 'lucide-react';

export function CollapseSeparated() {
  return (
    <Collapse
      variant="separated"
      defaultActiveKey="model"
      items={[
        {
          key: 'model',
          icon: <Sparkles aria-hidden="true" />,
          label: 'Default model behavior',
          description: 'Configure workspace reasoning preset and temperature',
          children: 'New sessions start with the balanced preset and can be overridden per thread.',
        },
        {
          key: 'alerts',
          icon: <Bell aria-hidden="true" />,
          label: 'Background notifications',
          description: 'Control desktop alerts and quota warning thresholds',
          children: 'Send a desktop alert for long-running runs and warn at 80% monthly usage.',
        },
        {
          key: 'security',
          icon: <Shield aria-hidden="true" />,
          label: 'Data retention',
          description: 'Manage audit log duration and export permissions',
          children:
            'Workspace activity logs stay available for 30 days and can be exported anytime.',
        },
      ]}
    />
  );
}
