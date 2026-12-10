import { ActionSheet, type ActionSheetAction } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

const basicActions: ActionSheetAction[] = [
  { key: 'camera', label: '拍照' },
  { key: 'album', label: '从相册选择' },
  { key: 'save', label: '保存至本地' },
];

const richActions: ActionSheetAction[] = [
  { key: 'edit', label: '编辑资料', description: '修改头像、昵称与个人简介' },
  { key: 'pin', label: '置顶会话', disabled: true },
  { key: 'delete', label: '删除记录', danger: true },
];

const asyncActions: ActionSheetAction[] = [
  { key: 'export', label: '导出备份包' },
  { key: 'clear', label: '清空缓存', danger: true },
];

export function ActionSheetScene() {
  const [basicOpen, setBasicOpen] = useState(false);
  const [richOpen, setRichOpen] = useState(false);
  const [asyncOpen, setAsyncOpen] = useState(false);
  const [noCancelOpen, setNoCancelOpen] = useState(false);
  const [lastAction, setLastAction] = useState('暂无操作');

  return (
    <div>
      <DemoBlock title="基础用法">
        <DemoGroup>
          <DemoCell title="基础动作面板" onClick={() => setBasicOpen(true)} />
          <DemoCell title="标题、描述与危险选项" onClick={() => setRichOpen(true)} />
          <DemoCell title="异步加载后自动关闭" onClick={() => setAsyncOpen(true)} />
          <DemoCell title="无底部取消按钮" onClick={() => setNoCancelOpen(true)} />
        </DemoGroup>
        <div className="leaf-m-demo-result">最近选择：{lastAction}</div>
      </DemoBlock>

      <ActionSheet
        open={basicOpen}
        onClose={() => setBasicOpen(false)}
        actions={basicActions}
        onSelect={(action) => setLastAction(String(action.label))}
      />

      <ActionSheet
        open={richOpen}
        onClose={() => setRichOpen(false)}
        title="照片操作"
        description="选择你要执行的操作，删除后不可恢复"
        actions={richActions}
        onSelect={(action) => setLastAction(String(action.label))}
      />

      <ActionSheet
        open={asyncOpen}
        onClose={() => setAsyncOpen(false)}
        title="确认执行"
        actions={asyncActions}
        onSelect={(action) =>
          new Promise<void>((resolve) => {
            setTimeout(() => {
              setLastAction(`已完成：${String(action.label)}`);
              resolve();
            }, 900);
          })
        }
      />

      <ActionSheet
        open={noCancelOpen}
        onClose={() => setNoCancelOpen(false)}
        title="选择排序方式"
        actions={[
          { key: 'newest', label: '按创建时间倒序' },
          { key: 'name', label: '按文件名称排序' },
        ]}
        cancelText={false}
        onSelect={(action) => setLastAction(String(action.label))}
      />
    </div>
  );
}
