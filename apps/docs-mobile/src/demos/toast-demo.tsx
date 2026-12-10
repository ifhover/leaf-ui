import { useMobileToast } from '@ifhover/leaf-ui-mobile';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

export function ToastScene() {
  const toast = useMobileToast();

  const handleLoadingDemo = () => {
    const handler = toast.loading({
      content: '正在同步...',
      forbidClick: true,
    });
    setTimeout(() => {
      handler.close();
      toast.success('同步完成');
    }, 1200);
  };

  return (
    <div>
      <DemoBlock title="基础与状态提示">
        <DemoGroup>
          <DemoCell title="文字轻提示" onClick={() => toast.show('已复制到剪贴板')} />
          <DemoCell title="成功提示" onClick={() => toast.success('提交成功')} />
          <DemoCell title="失败提示" onClick={() => toast.fail('网络异常，请重试')} />
          <DemoCell title="加载中（1.2 秒后成功）" onClick={handleLoadingDemo} />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="展示位置">
        <DemoGroup>
          <DemoCell
            title="顶部显示"
            onClick={() => toast.show({ content: '顶部通知内容', position: 'top' })}
          />
          <DemoCell
            title="底部显示"
            onClick={() => toast.show({ content: '底部提示内容', position: 'bottom' })}
          />
        </DemoGroup>
      </DemoBlock>
    </div>
  );
}
