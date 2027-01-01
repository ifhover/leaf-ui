import { DataCard, LinkButton, Tooltip } from '@ifhover/leaf-ui';
import { CircleQuestionMark, Users } from 'lucide-react';

export function DataCardBasic() {
  return (
    <DataCard
      icon={<Users />}
      title="Active users"
      description="Last 7 days"
      value="12,840"
      extra={
        <Tooltip content="Unique users who signed in at least once during this period.">
          <LinkButton variant="secondary" aria-label="How active users are counted">
            <CircleQuestionMark size={16} aria-hidden="true" />
          </LinkButton>
        </Tooltip>
      }
    />
  );
}
