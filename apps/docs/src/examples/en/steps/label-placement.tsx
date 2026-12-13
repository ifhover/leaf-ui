import { Steps } from '@ifhover/leaf-ui';

const items = [
  { title: 'Order paid', description: 'Payment received' },
  { title: 'Fulfillment', description: 'Preparing shipment' },
  { title: 'Delivery' },
];

export function StepsLabelPlacement() {
  return (
    <Steps
      aria-label="Order progress"
      current={1}
      labelPlacement="vertical"
      variant="primary"
      items={items}
    />
  );
}
