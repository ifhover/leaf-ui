import { Steps } from '@ifhover/leaf-ui';
import { CreditCard, PackageCheck, Truck } from 'lucide-react';

const items = [
  { title: 'Payment', icon: <CreditCard /> },
  { title: 'Shipping', icon: <Truck /> },
  { title: 'Delivery', icon: <PackageCheck /> },
];

export function StepsLabelPlacement() {
  return <Steps aria-label="Order progress" current={1} labelPlacement="vertical" items={items} />;
}
