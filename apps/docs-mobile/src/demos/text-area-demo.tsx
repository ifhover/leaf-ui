import { Form, FormGroup, FormItem, TextArea } from '@ifhover/leaf-ui-mobile';
import { useState } from 'react';
import { DemoBlock } from '../components/demo-block';

export function TextAreaScene() {
  const [intro, setIntro] = useState('热爱移动端界面设计，关注细腻动效与触控手感。');
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState('滚轮顺滑很多，期望继续补充更多表单控件。');

  return (
    <div>
      <DemoBlock title="表单内多行输入（无边框）">
        <Form surface="white" layout="vertical">
          <FormGroup>
            <FormItem label="个人简介" required>
              <TextArea
                value={intro}
                onChange={setIntro}
                autoSize={{ minRows: 2, maxRows: 5 }}
                maxLength={100}
                showCount
                clearable
                placeholder="一句话介绍你自己"
              />
            </FormItem>
            <FormItem label="订单备注">
              <TextArea
                value={note}
                onChange={setNote}
                rows={3}
                clearable
                placeholder="填写门禁密码或期望配送时间"
              />
            </FormItem>
          </FormGroup>
        </Form>
      </DemoBlock>

      <DemoBlock title="独立填充样式（filled）">
        <div className="leaf-m-demo-white-canvas">
          <div className="leaf-m-demo-stack">
            <TextArea
              variant="filled"
              value={feedback}
              onChange={setFeedback}
              autoSize={{ minRows: 3, maxRows: 5 }}
              maxLength={200}
              showCount
              clearable
              placeholder="请填写问题或建议"
            />
            <TextArea
              variant="filled"
              defaultValue="内容不符合要求，请补充具体步骤"
              status="error"
              rows={2}
            />
          </div>
        </div>
      </DemoBlock>
    </div>
  );
}
