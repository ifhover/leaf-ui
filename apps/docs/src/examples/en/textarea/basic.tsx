import { Form, FormField, Textarea } from '@ifhover/leaf-ui';

export function TextareaBasic() {
  return (
    <Form layout="vertical">
      <FormField label="Project description">
        <Textarea name="description" placeholder="Describe your new idea" />
      </FormField>
      <FormField label="Notes">
        <Textarea variant="muted" name="notes" placeholder="Add more details" />
      </FormField>
    </Form>
  );
}
