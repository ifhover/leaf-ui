import { DataCard, LinkButton, Tooltip } from '@ifhover/leaf-ui';
import { CircleQuestionMark, Users } from 'lucide-react';

export function DataCardBasic() {
  return (
    <DataCard
      icon={<Users />}
      title="活跃用户"
      description="最近 7 天"
      value="12,840"
      extra={
        <Tooltip content="统计周期内至少登录过一次的用户，按用户去重。">
          <LinkButton variant="secondary" aria-label="活跃用户统计口径">
            <CircleQuestionMark size={16} aria-hidden="true" />
          </LinkButton>
        </Tooltip>
      }
    />
  );
}
