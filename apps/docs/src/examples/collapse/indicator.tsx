import { Collapse } from '@ifhover/leaf-ui';

export function CollapseIndicator() {
  return (
    <Collapse
      accordion
      indicator="plus"
      defaultActiveKey="billing"
      items={[
        {
          key: 'billing',
          label: '按月还是按席位计费？',
          children: '按工作区当月活跃成员数计费，随时增减席位都会按天自动折算。',
        },
        {
          key: 'plan',
          label: '中途升级方案后何时生效？',
          children: '升级立即生效，无需迁移已有项目与历史对话记录。',
        },
        {
          key: 'export',
          label: '关闭工作区前可以导出数据吗？',
          children: '可以，管理员可在设置中一键导出全部配置与 JSON 历史归档。',
        },
      ]}
    />
  );
}
