import { Collapse } from '@ifhover/leaf-ui';
import { Bell, Shield, Sparkles } from 'lucide-react';

export function CollapseSeparated() {
  return (
    <Collapse
      variant="separated"
      defaultActiveKey="model"
      items={[
        {
          key: 'model',
          icon: <Sparkles aria-hidden="true" />,
          label: '默认模型设置',
          description: '配置工作区首选推理模型与温度参数',
          children: '新建对话默认使用均衡推理预设，可在单次会话顶部按需覆盖。',
        },
        {
          key: 'alerts',
          icon: <Bell aria-hidden="true" />,
          label: '任务通知',
          description: '管理后台完成、失败与配额预警推送',
          children: '当后台任务超过 30 秒时发送桌面提醒，并在用量达到 80% 时提示。',
        },
        {
          key: 'security',
          icon: <Shield aria-hidden="true" />,
          label: '数据保留策略',
          description: '控制对话日志留存周期与导出权限',
          children: '工作区默认保留 30 天操作审计记录，管理员可随时导出归档。',
        },
      ]}
    />
  );
}
