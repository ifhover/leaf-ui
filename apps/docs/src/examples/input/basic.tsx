import { Form, FormField, Input } from '@ifhover/leaf-ui';

export function InputBasic() {
  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="项目名称">
        <Input name="project" allowClear placeholder="为你的项目起个名字" />
      </FormField>
      <FormField label="项目简称">
        <Input variant="muted" name="shortName" allowClear placeholder="输入项目简称" />
      </FormField>
    </Form>
  );
}
