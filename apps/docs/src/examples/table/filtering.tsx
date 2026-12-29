import { Table } from '@ifhover/leaf-ui';

const members = [
  { id: '1', name: '林澈', team: '设计', projects: 8 },
  { id: '2', name: '周岚', team: '研发', projects: 3 },
  { id: '3', name: '许言', team: '产品', projects: 12 },
  { id: '4', name: '陈宁', team: '设计', projects: 5 },
  { id: '5', name: '苏杭', team: '研发', projects: 9 },
];

export function TableFiltering() {
  return (
    <Table
      data={members}
      columns={[
        { dataIndex: 'name', title: '成员', sorter: true },
        { dataIndex: 'team', title: '团队', filters: true },
        {
          dataIndex: 'projects',
          title: '项目数',
          align: 'end',
          filterMultiple: false,
          filters: [
            { label: '5 个及以下', value: 5 },
            { label: '超过 5 个', value: 6 },
          ],
          onFilter: (value, member) => (value === 5 ? member.projects <= 5 : member.projects > 5),
        },
      ]}
      rowKey="id"
      aria-label="筛选成员"
      pagination={false}
    />
  );
}
