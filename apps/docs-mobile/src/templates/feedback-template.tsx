import {
  Button,
  Form,
  FormGroup,
  FormItem,
  ImageUploader,
  type ImageUploadItem,
  Input,
  NavBar,
  Result,
  Selector,
  type SelectorOption,
  Switch,
  TextArea,
  useMobileToast,
} from '@ifhover/leaf-ui-mobile';
import { withBase } from '@rspress/core/runtime';
import { type FormEvent, useState } from 'react';
import { useTemplateBack } from './use-template-back';
import './templates.scss';

const issueCategories: readonly SelectorOption<string>[] = [
  { label: '交互异常', value: 'interaction' },
  { label: '样式建议', value: 'visual' },
  { label: '性能优化', value: 'perf' },
  { label: '新组件需求', value: 'feature' },
];

export function FeedbackTemplateScene() {
  const toast = useMobileToast();
  const handleBack = useTemplateBack();

  const [category, setCategory] = useState<string[]>(['interaction']);
  const [title, setTitle] = useState('表单页深色主题适配建议');
  const [description, setDescription] = useState(
    '在暗色模式下开启输入框时，希望能进一步增强占位文字的可读对比度。',
  );
  const [attachments, setAttachments] = useState<ImageUploadItem[]>(() => [
    { key: 'sample', url: withBase('/artworks/artwork-botanical.png'), name: 'SCREENSHOT.png' },
  ]);
  const [email, setEmail] = useState('linqinghe@leaf-ui.dev');
  const [allowFollowUp, setAllowFollowUp] = useState(true);

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!title.trim() && !description.trim()) {
      toast.show('请填写问题标题或描述后再提交');
      return;
    }
    setSubmitting(true);
    setTimeout(() => {
      setSubmitting(false);
      setSubmitted(true);
      toast.success('反馈提交成功');
    }, 600);
  };

  const resetForm = () => {
    setSubmitted(false);
    setTitle('');
    setDescription('');
  };

  return (
    <div className="leaf-m-tpl">
      <div className="leaf-m-tpl__top">
        <NavBar title="意见反馈" safeAreaInsetTop onBack={handleBack} />
      </div>

      <div className="leaf-m-demo-scroll-pane">
        {submitted ? (
          <div className="leaf-m-tpl-result-wrap">
            <Result
              status="success"
              title="反馈已提交"
              description="工单号 #LF-20261210 · 感谢你的细心反馈，团队将在 24 小时内查阅。"
              extra={
                <Button variant="secondary" onClick={resetForm}>
                  继续提交反馈
                </Button>
              }
            />
          </div>
        ) : (
          <Form surface="white" onSubmit={handleSubmit}>
            <FormGroup title="问题分类">
              <div style={{ padding: 12 }}>
                <Selector
                  shape="pill"
                  columns={0}
                  showCheckMark={false}
                  options={issueCategories}
                  value={category}
                  onChange={(nextVal) => {
                    if (nextVal.length > 0) setCategory(nextVal);
                  }}
                />
              </div>
            </FormGroup>

            <FormGroup title="问题与截图">
              <FormItem label="标题" required>
                <Input
                  value={title}
                  onChange={setTitle}
                  placeholder="简要概括遇到的问题"
                  clearable
                />
              </FormItem>
              <FormItem label="详细描述" layout="vertical">
                <TextArea
                  value={description}
                  onChange={setDescription}
                  rows={4}
                  maxLength={200}
                  showCount
                  placeholder="请补充复现步骤或改进建议..."
                />
              </FormItem>
              <FormItem label="相关截图（最多 4 张）" layout="vertical">
                <ImageUploader
                  value={attachments}
                  onChange={setAttachments}
                  maxCount={4}
                  columns={4}
                  uploadText="添加图片"
                />
              </FormItem>
            </FormGroup>

            <FormGroup title="联系方式">
              <FormItem label="联系邮箱">
                <Input
                  type="email"
                  value={email}
                  onChange={setEmail}
                  placeholder="用于接收进度通知"
                />
              </FormItem>
              <FormItem label="允许进度回访" center>
                <Switch checked={allowFollowUp} onChange={setAllowFollowUp} />
              </FormItem>
            </FormGroup>

            <div className="leaf-m-tpl-feedback__submit">
              <Button type="submit" block loading={submitting} loadingText="正在提交...">
                提交反馈
              </Button>
            </div>
          </Form>
        )}
      </div>
    </div>
  );
}
