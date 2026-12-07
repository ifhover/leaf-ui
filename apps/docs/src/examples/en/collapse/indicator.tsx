import { Collapse } from '@ifhover/leaf-ui';

export function CollapseIndicator() {
  return (
    <Collapse
      accordion
      indicator="plus"
      defaultActiveKey="billing"
      items={[
        {
          key: 'billing',
          label: 'How does billing work?',
          children: 'Plans are billed monthly for each active member and prorated automatically.',
        },
        {
          key: 'plan',
          label: 'When do plan upgrades take effect?',
          children: 'Upgrades apply right away without migrating existing workspaces.',
        },
        {
          key: 'export',
          label: 'Can I export workspace data anytime?',
          children:
            'Workspace owners can export full configuration and JSON archives in one click.',
        },
      ]}
    />
  );
}
