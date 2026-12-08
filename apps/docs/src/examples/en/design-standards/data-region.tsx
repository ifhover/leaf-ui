import { CardTitle, Flex, Input, Table } from '@ifhover/leaf-ui';
import { useState } from 'react';

const members = [
  { id: 'alex', name: 'Alex Morgan', team: 'Design' },
  { id: 'sam', name: 'Sam Taylor', team: 'Engineering' },
  { id: 'jordan', name: 'Jordan Lee', team: 'Product' },
];

export function DataRegion() {
  const [search, setSearch] = useState('');
  const visible = members.filter((member) =>
    member.name.toLowerCase().includes(search.trim().toLowerCase()),
  );
  return (
    <Flex direction="column" gap="md">
      <CardTitle level={2} size="lg" description="View member names and their teams.">
        Team members
      </CardTitle>
      <Flex align="center" gap="sm" wrap>
        <Input
          aria-label="Search members"
          placeholder="Search members"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />
        <span role="status" style={{ color: 'var(--leaf-color-text-muted)' }}>
          {visible.length} {visible.length === 1 ? 'member' : 'members'}
        </span>
      </Flex>
      <Table
        aria-label="Team members"
        data={visible}
        rowKey="id"
        columns={[
          { dataIndex: 'name', title: 'Member' },
          { dataIndex: 'team', title: 'Team' },
        ]}
        pagination={false}
      />
    </Flex>
  );
}
