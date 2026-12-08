import { Card } from '@ifhover/leaf-ui';

export function CardTabs() {
  return (
    <Card
      tabs={{
        'aria-label': 'Project overview',
        items: [
          {
            key: 'overview',
            label: 'Overview',
            children: <span>Keep design and development working from the same plan.</span>,
          },
          {
            key: 'activity',
            label: 'Activity',
            children: <span>The component guidelines were updated today.</span>,
          },
        ],
      }}
    />
  );
}
