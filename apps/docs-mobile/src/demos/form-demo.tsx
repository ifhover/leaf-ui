import {
  Button,
  DatePicker,
  Form,
  FormGroup,
  FormItem,
  Input,
  Picker,
  type PickerColumn,
  type PickerOptionValue,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { type FormEvent, useState } from 'react';
import { DemoBlock } from '../components/demo-block';

const cityOptions: PickerColumn = [
  { label: '杭州', value: 'hangzhou' },
  { label: '上海', value: 'shanghai' },
  { label: '深圳', value: 'shenzhen' },
  { label: '成都', value: 'chengdu' },
];

const cycleOptions: PickerColumn = [
  { label: '每天凌晨', value: 'daily' },
  { label: '每周一', value: 'weekly' },
  { label: '每月 1 号', value: 'monthly' },
];

function formatDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function FormScene() {
  const [name, setName] = useState('林深');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('12345');
  const [address, setAddress] = useState('');

  const [cityOpen, setCityOpen] = useState(false);
  const [cityValue, setCityValue] = useState<PickerOptionValue[]>(['hangzhou']);

  const [birthdayOpen, setBirthdayOpen] = useState(false);
  const [birthday, setBirthday] = useState<Date | undefined>(() => new Date(1998, 5, 18));

  const [deviceName, setDeviceName] = useState('Leaf Phone');
  const [cycleOpen, setCycleOpen] = useState(false);
  const [cycleValue, setCycleValue] = useState<PickerOptionValue[]>(['daily']);

  const toast = useMobileToast();
  const [submitted, setSubmitted] = useState(false);
  const [submitMessage, setSubmitMessage] = useState('');

  const cityLabel = cityOptions.find((item) => item.value === cityValue[0])?.label;
  const cycleLabel = cycleOptions.find((item) => item.value === cycleValue[0])?.label;
  const passwordError = submitted && password.length < 6 ? '密码长度不能少于 6 位' : undefined;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitted(true);
    if (password.length < 6) {
      toast.fail('请检查标红字段');
      setSubmitMessage('请检查标红字段后再提交');
      return;
    }
    toast.success('设置已保存');
    setSubmitMessage(
      `已提交：${name || '未填姓名'} / ${cityLabel ?? '未选城市'} / ${birthday ? formatDate(birthday) : '未选生日'}`,
    );
  };

  return (
    <div>
      <DemoBlock title="白色卡片（灰底背景 · 默认右对齐）">
        <Form
          surface="white"
          onSubmit={handleSubmit}
          footer={
            <Button type="submit" block>
              保存设置
            </Button>
          }
        >
          <FormGroup title="基本资料">
            <FormItem label="姓名" required>
              <Input value={name} onChange={setName} clearable placeholder="请输入姓名" />
            </FormItem>
            <FormItem label="手机号">
              <Input
                type="tel"
                value={phone}
                onChange={setPhone}
                placeholder="选填，用于接收通知"
              />
            </FormItem>
            <FormItem label="出生日期" placeholder="请选择" onClick={() => setBirthdayOpen(true)}>
              {birthday ? formatDate(birthday) : undefined}
            </FormItem>
            <FormItem label="常驻城市" placeholder="请选择" onClick={() => setCityOpen(true)}>
              {cityLabel}
            </FormItem>
          </FormGroup>

          <FormGroup title="账号安全" footer="点击下方按钮提交并触发校验反馈">
            <FormItem label="登录密码" error={passwordError}>
              <Input
                type="password"
                value={password}
                onChange={setPassword}
                showPasswordToggle
                placeholder="至少 6 位字符"
              />
            </FormItem>
            <FormItem label="详细地址" layout="vertical">
              <Input value={address} onChange={setAddress} placeholder="街道、楼栋或门牌号" />
            </FormItem>
          </FormGroup>
        </Form>

        {submitMessage ? <div className="leaf-m-demo-result">{submitMessage}</div> : null}
      </DemoBlock>

      <DemoBlock title="白底描边卡片与灰卡（白底背景）">
        <div className="leaf-m-demo-white-canvas">
          <Form surface="white" bordered align="left" labelWidth={84}>
            <FormGroup title="纯白画布浅色描边白卡">
              <FormItem label="店铺状态">营业中</FormItem>
              <FormItem label="自动结算">已开启</FormItem>
            </FormGroup>
          </Form>

          <Form surface="muted" align="left" labelWidth={84}>
            <FormGroup title="云端备份">
              <FormItem label="设备名称">
                <Input value={deviceName} onChange={setDeviceName} placeholder="请输入设备名" />
              </FormItem>
              <FormItem label="备份频率" placeholder="请选择" onClick={() => setCycleOpen(true)}>
                {cycleLabel}
              </FormItem>
              <FormItem label="端到端加密" help="密钥仅保留在本地设备">
                已开启
              </FormItem>
            </FormGroup>
          </Form>
        </div>
      </DemoBlock>

      <DatePicker
        open={birthdayOpen}
        onClose={() => setBirthdayOpen(false)}
        title="出生日期"
        value={birthday}
        min={new Date(1960, 0, 1)}
        max={new Date(2026, 11, 31)}
        onConfirm={setBirthday}
      />

      <Picker
        open={cityOpen}
        onClose={() => setCityOpen(false)}
        title="常驻城市"
        options={cityOptions}
        value={cityValue}
        onConfirm={setCityValue}
      />

      <Picker
        open={cycleOpen}
        onClose={() => setCycleOpen(false)}
        title="备份频率"
        options={cycleOptions}
        value={cycleValue}
        onConfirm={setCycleValue}
      />
    </div>
  );
}
