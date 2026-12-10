import { Form, FormGroup, FormItem, Input } from '@ifhover/leaf-ui-mobile';
import { Search } from 'lucide-react';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function InputScene() {
  const [name, setName] = useState('林深');
  const [phone, setPhone] = useState('13800138000');
  const [password, setPassword] = useState('leaf2026');
  const [remark, setRemark] = useState('工作日配送');
  const [searchText, setSearchText] = useState('');

  return (
    <div>
      <DemoBlock title="搭配表单项使用（默认无边框）">
        <Form surface="white">
          <FormGroup>
            <FormItem label="姓名" required>
              <Input value={name} onChange={setName} clearable placeholder="请输入姓名" />
            </FormItem>
            <FormItem label="手机号">
              <Input
                type="tel"
                value={phone}
                onChange={setPhone}
                clearable
                prefix={<span>+86</span>}
                suffix={<span>已验证</span>}
              />
            </FormItem>
            <FormItem label="密码">
              <Input
                type="password"
                value={password}
                onChange={setPassword}
                showPasswordToggle
                clearable
                placeholder="请输入密码"
              />
            </FormItem>
            <FormItem label="备注">
              <Input
                value={remark}
                onChange={setRemark}
                maxLength={20}
                showCount
                clearable
                placeholder="选填配送备注"
              />
            </FormItem>
            <FormItem label="邮箱" error="请输入正确的邮箱格式">
              <Input defaultValue="invalid-mail" clearable />
            </FormItem>
          </FormGroup>
        </Form>
      </DemoBlock>

      <DemoBlock title="独立填充样式（filled）">
        <div className="leaf-m-demo-white-canvas">
          <div className="leaf-m-demo-stack">
            <Input
              variant="filled"
              value={searchText}
              onChange={setSearchText}
              clearable
              prefix={<Search size={16} aria-hidden="true" />}
              placeholder="搜索联系人或城市"
            />
            <Input variant="filled" defaultValue="格式有误内容" status="error" clearable />
            <Input variant="filled" defaultValue="禁用不可编辑" disabled />
          </div>
        </div>
      </DemoBlock>
    </div>
  );
}
