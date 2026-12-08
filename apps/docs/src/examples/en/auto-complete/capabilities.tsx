import { AutoComplete, Flex, Form, FormField } from '@ifhover/leaf-ui';

const options = [
  {
    label: 'Team',
    options: [
      {
        value: 'alice@example.com',
        label: (
          <Flex gap={8} align="center">
            <span style={{ fontWeight: 700 }}>Alice</span>
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>Design</span>
          </Flex>
        ),
        searchLabel: 'Alice Design',
      },
      {
        value: 'bob@example.com',
        label: (
          <Flex gap={8} align="center">
            <span style={{ fontWeight: 700 }}>Bob</span>
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>Engineering</span>
          </Flex>
        ),
        searchLabel: 'Bob Engineering',
      },
    ],
  },
];

export function Capabilities() {
  return (
    <Form layout="vertical">
      <FormField label="Team email">
        <AutoComplete
          aria-label="Team email"
          options={options}
          placeholder="Search a name or role"
        />
      </FormField>
    </Form>
  );
}
