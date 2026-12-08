import { Flex, Textarea } from '@ifhover/leaf-ui';
export function ExtensionDemo() {
  return (
    <Flex direction="column" align="stretch" gap="md">
      <label htmlFor="textarea-extension-1">
        Auto height
        <Textarea
          id="textarea-extension-1"
          autoSize={{ minRows: 2, maxRows: 6 }}
          placeholder="Type more content"
        />
      </label>
      <label htmlFor="textarea-extension-2">
        Character count
        <Textarea
          id="textarea-extension-2"
          showCount
          maxLength={120}
          defaultValue="Start your plan here."
        />
      </label>
    </Flex>
  );
}
