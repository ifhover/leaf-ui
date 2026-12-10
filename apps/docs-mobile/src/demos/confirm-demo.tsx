import { Confirm, useMobileConfirm } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock, DemoCell, DemoGroup } from '../components/demo-block';

export function ConfirmScene() {
  const { confirm } = useMobileConfirm();
  const [openPill, setOpenPill] = useState(false);

  return (
    <>
      <DemoBlock title="基础用法">
        <DemoGroup>
          <DemoCell
            title="提示弹窗"
            onClick={() =>
              void confirm({
                title: '标题',
                description: '代码是写出来给人看的，附带能在机器上运行。',
              })
            }
          />
          <DemoCell
            title="无标题弹窗"
            onClick={() =>
              void confirm({
                description: '代码是写出来给人看的，附带能在机器上运行。',
              })
            }
          />
          <DemoCell
            title="确认弹窗"
            onClick={() =>
              void confirm({
                title: '标题',
                description: '代码是写出来给人看的，附带能在机器上运行。',
                showCancel: true,
              })
            }
          />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="按钮风格">
        <DemoGroup>
          <DemoCell title="圆角胶囊样式" onClick={() => setOpenPill(true)} />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="语义状态">
        <DemoGroup>
          <DemoCell
            title="警告弹窗"
            onClick={() =>
              void confirm({
                title: '确定离开当前页面？',
                description: '未保存的编辑内容将会丢失。',
                type: 'warning',
              })
            }
          />
          <DemoCell
            title="危险操作"
            danger
            onClick={() =>
              void confirm({
                title: '确认删除？',
                description: '删除后无法恢复。',
                type: 'danger',
                confirmText: '删除',
              })
            }
          />
        </DemoGroup>
      </DemoBlock>

      <DemoBlock title="异步关闭">
        <DemoGroup>
          <DemoCell
            title="异步关闭"
            onClick={() =>
              void confirm({
                title: '异步确认',
                description: '点击确定后 1 秒自动关闭',
                onConfirm: () =>
                  new Promise<void>((resolve) => {
                    setTimeout(resolve, 1000);
                  }),
              })
            }
          />
        </DemoGroup>
      </DemoBlock>

      <Confirm
        open={openPill}
        title="标题"
        description="代码是写出来给人看的，附带能在机器上运行。"
        buttonLayout="pill"
        onClose={() => setOpenPill(false)}
      />
    </>
  );
}
