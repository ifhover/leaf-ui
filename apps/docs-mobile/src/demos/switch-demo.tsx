import { Form, FormGroup, FormItem, Switch, useMobileToast } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function SwitchScene() {
  const toast = useMobileToast();
  const [notify, setNotify] = useState(true);
  const [autoSave, setAutoSave] = useState(false);

  const handleAsyncSync = (nextChecked: boolean) =>
    new Promise<void>((resolve) => {
      setTimeout(() => {
        setAutoSave(nextChecked);
        toast.success(nextChecked ? '已开启自动备份' : '已关闭自动备份');
        resolve();
      }, 800);
    });

  return (
    <div>
      <DemoBlock title="基础与大小规格">
        <Form surface="white">
          <FormGroup>
            <FormItem label="消息通知" align="right" center>
              <Switch checked={notify} onChange={setNotify} aria-label="消息通知" />
            </FormItem>
            <FormItem label="小号开关" align="right" center>
              <Switch size="sm" defaultChecked aria-label="小号开关" />
            </FormItem>
            <FormItem label="禁用状态" align="right" center disabled>
              <Switch defaultChecked aria-label="禁用状态" />
            </FormItem>
          </FormGroup>
        </Form>
      </DemoBlock>

      <DemoBlock title="异步切换与加载锁定">
        <Form surface="white">
          <FormGroup>
            <FormItem
              label="自动云备份"
              align="right"
              center
              help="点击后模拟异步请求 800ms 完成切换"
            >
              <Switch checked={autoSave} onChange={handleAsyncSync} aria-label="自动云备份" />
            </FormItem>
          </FormGroup>
        </Form>
      </DemoBlock>
    </div>
  );
}
