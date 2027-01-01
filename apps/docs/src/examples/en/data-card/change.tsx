import { DataCard, Flex } from '@ifhover/leaf-ui';
import { Package, ShoppingBag, UserPlus } from 'lucide-react';

const metrics = [
  { title: 'New users', value: 864, change: 50, icon: <UserPlus />, iconColor: 'success' },
  { title: 'Orders', value: 326, change: -8.2, icon: <ShoppingBag />, iconColor: 'warning' },
  { title: 'Products', value: 128, change: 0, icon: <Package />, iconColor: 'primary' },
] as const;

export function DataCardChange() {
  return (
    <Flex wrap gap="md">
      {metrics.map((metric) => (
        <DataCard key={metric.title} {...metric} style={{ flex: '1 1 184px' }} />
      ))}
    </Flex>
  );
}
