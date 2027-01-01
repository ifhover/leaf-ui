import { Form, FormField, Textarea } from '@ifhover/leaf-ui';

export function TextareaBasic() {
  return (
    <Form layout="vertical">
      <FormField label="项目简介">
        <Textarea name="description" placeholder="描述一下你的新想法" />
      </FormField>
      <FormField label="备注">
        <Textarea variant="muted" name="notes" placeholder="补充其他信息" />
      </FormField>
    </Form>
  );
}
