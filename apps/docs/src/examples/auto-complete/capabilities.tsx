import { AutoComplete, Flex, Form, FormField } from '@ifhover/leaf-ui';

const options = [
  {
    label: '团队',
    options: [
      {
        value: 'alice@example.com',
        label: (
          <Flex gap={8} align="center">
            <span style={{ fontWeight: 700 }}>Alice</span>
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>设计</span>
          </Flex>
        ),
        searchLabel: 'Alice 设计',
      },
      {
        value: 'bob@example.com',
        label: (
          <Flex gap={8} align="center">
            <span style={{ fontWeight: 700 }}>Bob</span>
            <span style={{ color: 'var(--leaf-color-text-muted)' }}>工程</span>
          </Flex>
        ),
        searchLabel: 'Bob 工程',
      },
    ],
  },
];

export function Capabilities() {
  return (
    <Form layout="vertical">
      <FormField label="团队邮箱">
        <AutoComplete aria-label="团队邮箱" options={options} placeholder="搜索姓名或职责" />
      </FormField>
    </Form>
  );
}
