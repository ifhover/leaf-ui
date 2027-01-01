import { Form, FormField, Input } from '@ifhover/leaf-ui';

export function InputBasic() {
  return (
    <Form layout="vertical" onSubmit={(event) => event.preventDefault()}>
      <FormField label="Project name">
        <Input name="project" allowClear placeholder="Name your project" />
      </FormField>
      <FormField label="Short name">
        <Input variant="muted" name="shortName" allowClear placeholder="Enter a short name" />
      </FormField>
    </Form>
  );
}
