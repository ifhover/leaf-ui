import { Table } from '@ifhover/leaf-ui';

const members = [
  { id: 'alex', name: 'Alex Morgan', team: 'Design', projects: 8 },
  { id: 'sam', name: 'Sam Taylor', team: 'Engineering', projects: 3 },
  { id: 'jordan', name: 'Jordan Lee', team: 'Product', projects: 12 },
  { id: 'riley', name: 'Riley Chen', team: 'Design', projects: 5 },
  { id: 'casey', name: 'Casey Kim', team: 'Engineering', projects: 9 },
];

export function TableFiltering() {
  return (
    <Table
      data={members}
      columns={[
        { dataIndex: 'name', title: 'Member', sorter: true },
        { dataIndex: 'team', title: 'Team', filters: true },
        {
          dataIndex: 'projects',
          title: 'Projects',
          align: 'end',
          filterMultiple: false,
          filters: [
            { label: 'Up to 5', value: 5 },
            { label: 'Over 5', value: 6 },
          ],
          onFilter: (value, member) => (value === 5 ? member.projects <= 5 : member.projects > 5),
        },
      ]}
      rowKey="id"
      aria-label="Filter members"
      pagination={false}
    />
  );
}
