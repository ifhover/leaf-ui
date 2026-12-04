import { Table } from '@ifhover/leaf-ui';

const tasks = [
  { id: '1', team: 'Design', owner: 'Alex Morgan', task: 'Revise color tokens' },
  { id: '2', team: 'Design', owner: 'Riley Chen', task: 'Audit menu badge spacing' },
  { id: '3', team: 'Engineering', owner: 'Sam Taylor', task: 'Implement table rowGroup' },
  { id: '4', team: 'Engineering', owner: 'Casey Kim', task: 'Isolate portal token scope' },
];

export function TableRowGroupDemo() {
  return (
    <Table
      data={tasks}
      columns={[
        { dataIndex: 'owner', title: 'Owner' },
        { dataIndex: 'task', title: 'Task' },
      ]}
      rowKey="id"
      pagination={false}
      rowGroup={{
        getGroupKey: (row) => row.team,
        renderGroupHeader: (group) => `${group.key} (${group.rows.length})`,
      }}
      aria-label="Tasks grouped by team"
    />
  );
}
