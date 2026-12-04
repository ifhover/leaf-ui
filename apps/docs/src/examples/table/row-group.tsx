import { Table } from '@ifhover/leaf-ui';

const tasks = [
  { id: '1', team: '设计', owner: '林澈', task: '色彩系统修订' },
  { id: '2', team: '设计', owner: '陈宁', task: '菜单对齐核查' },
  { id: '3', team: '研发', owner: '周岚', task: '表格行分组实现' },
  { id: '4', team: '研发', owner: '苏杭', task: '浮层作用域隔离' },
];

export function TableRowGroupDemo() {
  return (
    <Table
      data={tasks}
      columns={[
        { dataIndex: 'owner', title: '负责人' },
        { dataIndex: 'task', title: '事项' },
      ]}
      rowKey="id"
      pagination={false}
      rowGroup={{
        getGroupKey: (row) => row.team,
        renderGroupHeader: (group) => `${group.key}（${group.rows.length} 项）`,
      }}
      aria-label="按团队分组的任务表"
    />
  );
}
