import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { createRef } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import {
  Alert,
  AutoComplete,
  Badge,
  Card,
  Cascader,
  Checkbox,
  CheckboxGroup,
  ColorPicker,
  ConfigProvider,
  DatePicker,
  DateRangePicker,
  Form,
  Input,
  InputNumber,
  InputOTP,
  InputSearch,
  Pagination,
  Progress,
  RadioGroup,
  Select,
  Skeleton,
  Switch,
  Tabs,
  Tag,
  Textarea,
  TreeSelect,
  useConfirm,
  useMessage,
  useNotification,
} from '../index';

afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
});

function ServiceActions() {
  const { message } = useMessage();
  const notification = useNotification();
  const confirm = useConfirm();
  return (
    <>
      <button
        type="button"
        onClick={() => message.open({ content: <Tag>Message content tag</Tag> })}
      >
        Message request
      </button>
      <button type="button" onClick={() => notification.open({ title: 'Scoped notification' })}>
        Notification request
      </button>
      <button
        type="button"
        onClick={() => {
          void confirm.confirm({
            title: 'Scoped confirm',
            children: <Input aria-label="Confirm user input" />,
          });
        }}
      >
        Confirm request
      </button>
    </>
  );
}

describe('component defaults rollout', () => {
  it('applies muted defaults to field shells, including composed inputs and picker modes', () => {
    const muted = { variant: 'muted' } as const;
    const { container } = render(
      <ConfigProvider
        components={{
          Input: muted,
          Select: muted,
          Textarea: muted,
          InputOTP: muted,
          InputNumber: { fieldVariant: 'muted' },
          AutoComplete: muted,
          Cascader: muted,
          TreeSelect: muted,
          DatePicker: muted,
          DateRangePicker: muted,
          ColorPicker: muted,
        }}
      >
        <Input />
        <InputSearch />
        <InputOTP />
        <Textarea />
        <InputNumber />
        <InputNumber variant="split" stringMode />
        <Select options={[]} multiple />
        <TreeSelect options={[]} />
        <Cascader options={[]} />
        <AutoComplete options={[]} />
        <DatePicker />
        <DatePicker picker="time" />
        <DateRangePicker />
        <DateRangePicker picker="time" />
        <ColorPicker />
        <ColorPicker mode="gradient" />
        <Input variant="outline" aria-label="Outlined" />
        <Select variant="outline" options={[]} />
      </ConfigProvider>,
    );
    const fields = (selector: string) =>
      container.querySelectorAll(`${selector}[data-variant="muted"]`);
    expect(fields('.leaf-input')).toHaveLength(2);
    expect(fields('.leaf-input-number__field')).toHaveLength(2);
    expect(fields('.leaf-input-number--split .leaf-input-number__field')).toHaveLength(1);
    expect(fields('.leaf-date-picker')).toHaveLength(4);
    expect(fields('.leaf-color-picker')).toHaveLength(2);
    for (const selector of [
      '.leaf-input-otp',
      '.leaf-textarea',
      '.leaf-select',
      '.leaf-tree-select',
      '.leaf-cascader',
      '.leaf-autocomplete',
    ]) {
      expect(fields(selector), selector).toHaveLength(1);
    }
    expect(container.querySelectorAll('[data-variant="outline"]')).toHaveLength(2);
    expect(container.querySelector('[variant], [fieldvariant]')).toBeNull();
  });

  it('carries the picker appearance into search, color and gradient fields in portals', () => {
    render(
      <ConfigProvider
        components={{ Input: { variant: 'outline' }, InputNumber: { fieldVariant: 'outline' } }}
      >
        <Cascader variant="muted" options={[]} showSearch defaultOpen />
        <ColorPicker variant="muted" defaultOpen />
        <ColorPicker variant="muted" mode="gradient" defaultOpen />
      </ConfigProvider>,
    );
    for (const selector of [
      '.leaf-cascader__search .leaf-input',
      '.leaf-color-picker__panel .leaf-input',
      '.leaf-color-picker__gradient-field .leaf-color-picker',
      '.leaf-color-picker__gradient-field .leaf-input-number__field',
    ]) {
      expect(document.querySelector(selector), selector).toHaveAttribute('data-variant', 'muted');
    }
  });

  it('keeps embedded tabs and pagination controls isolated from standalone defaults', () => {
    render(
      <ConfigProvider
        components={{
          Tabs: { size: 'lg', type: 'card' },
          Select: { disabled: true },
          Pagination: { size: 'sm', variant: 'ghost', showSizeChanger: true },
        }}
      >
        <Tabs items={[{ key: 'a', label: 'Standalone tab', children: 'Standalone panel' }]} />
        <Card
          title="Tabbed card"
          size="sm"
          tabs={{ items: [{ key: 'a', label: 'Embedded tab', children: 'Embedded panel' }] }}
        />
        <Pagination total={100} />
      </ConfigProvider>,
    );
    expect(screen.getByRole('tab', { name: 'Standalone tab' }).closest('.leaf-tabs')).toHaveClass(
      'leaf-tabs--lg',
      'leaf-tabs--card',
    );
    expect(screen.getByRole('tab', { name: 'Embedded tab' }).closest('.leaf-tabs')).toHaveClass(
      'leaf-tabs--sm',
      'leaf-tabs--line',
    );
    expect(screen.getByRole('combobox')).not.toBeDisabled();
  });

  it('preserves the native numeric input, focus and current value when defaults change or reset', () => {
    const ref = createRef<HTMLInputElement>();
    const view = (defaults: 'sm' | 'lg' | null) => (
      <ConfigProvider components={{ InputNumber: defaults === null ? null : { size: defaults } }}>
        <form aria-label="Number form">
          <InputNumber ref={ref} name="amount" aria-label="Amount" defaultValue={4} />
        </form>
      </ConfigProvider>
    );
    const { rerender } = render(view('sm'));
    const node = screen.getByRole('spinbutton');
    fireEvent.focus(node);
    fireEvent.change(node, { target: { value: '7' } });
    rerender(view('lg'));
    expect(ref.current).toBe(node);
    expect(node).toHaveValue('7');
    rerender(view(null));
    expect(ref.current).toBe(node);
    expect(node).toHaveValue('7');
  });

  it('freezes request options while forwarding the calling scope to service content', async () => {
    const view = (duration: number) => (
      <ConfigProvider locale="en-US">
        <ConfigProvider
          components={{
            Message: { duration, type: 'warning' },
            Notification: { duration, placement: 'bottom-left' },
            Confirm: { confirmText: 'Proceed', showCancel: false },
            Tag: { variant: 'solid' },
            Input: { size: 'sm' },
          }}
        >
          <ServiceActions />
        </ConfigProvider>
      </ConfigProvider>
    );
    const { rerender } = render(view(1));
    // 等待按需加载的浮层宿主完成预热，再启用假定时器校验超时冻结行为。
    await Promise.all([
      import('../message/host'),
      import('../notification/host'),
      import('../confirm/host'),
    ]);
    await act(async () => {});
    vi.useFakeTimers();
    fireEvent.click(screen.getByText('Message request'));
    fireEvent.click(screen.getByText('Notification request'));
    expect(screen.getByText('Message content tag').closest('.leaf-tag')).toHaveClass(
      'leaf-tag--solid',
    );
    expect(document.querySelector('.leaf-notification-region--bottom-left')).toHaveTextContent(
      'Scoped notification',
    );
    act(() => vi.advanceTimersByTime(500));
    rerender(view(10));
    act(() => vi.advanceTimersByTime(600));
    expect(document.querySelector('.leaf-message-slot')).toHaveAttribute('data-state', 'closing');
    expect(screen.queryByRole('status')).toBeNull();
    act(() => vi.advanceTimersByTime(1000));
    expect(screen.queryByText('Message content tag')).toBeNull();
    expect(screen.queryByText('Scoped notification')).toBeNull();
    fireEvent.click(screen.getByText('Confirm request'));
    expect(screen.getByRole('button', { name: 'Proceed' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Cancel' })).toBeNull();
    expect(
      screen.getByRole('textbox', { name: 'Confirm user input' }).closest('.leaf-input'),
    ).toHaveClass('leaf-input--sm');
  });

  it('keeps group values and field identities independent from individual control defaults', () => {
    const changed = vi.fn();
    render(
      <ConfigProvider
        components={{
          Checkbox: {
            defaultChecked: true,
            id: 'standalone-checkbox',
            name: 'standalone',
            onChange: changed,
          },
          Radio: { checked: true, name: 'standalone-radio' },
          CheckboxGroup: { size: 'sm', defaultValue: ['a'] },
          RadioGroup: { size: 'lg', defaultValue: 'a' },
        }}
      >
        <Form aria-label="Choice form">
          <Checkbox>Standalone choice</Checkbox>
          <CheckboxGroup
            name="checks"
            options={[
              { value: 'a', label: 'Check A' },
              { value: 'b', label: 'Check B' },
            ]}
          />
          <RadioGroup
            name="radio"
            options={[
              { value: 'a', label: 'Radio A' },
              { value: 'b', label: 'Radio B' },
            ]}
          />
        </Form>
      </ConfigProvider>,
    );
    const form = screen.getByRole('form') as HTMLFormElement;
    expect(screen.getByLabelText('Standalone choice')).toBeChecked();
    expect(screen.getByLabelText('Check B')).not.toBeChecked();
    expect(screen.getByLabelText('Radio B')).not.toBeChecked();
    fireEvent.click(screen.getByLabelText('Check B'));
    expect(changed).not.toHaveBeenCalled();
    expect(new FormData(form).getAll('checks')).toEqual(['a', 'b']);
    expect(new FormData(form).get('radio')).toBe('a');
    expect(form.querySelectorAll('#standalone-checkbox')).toHaveLength(1);
  });

  it('does not let explicit or configured enabled controls escape a disabled Form', () => {
    render(
      <ConfigProvider components={{ Checkbox: { disabled: false }, Switch: { disabled: false } }}>
        <Form disabled>
          <Checkbox disabled={false}>Locked choice</Checkbox>
          <Switch disabled={false}>Locked switch</Switch>
        </Form>
      </ConfigProvider>,
    );
    expect(screen.getByLabelText('Locked choice')).toBeDisabled();
    expect(screen.getByRole('switch')).toBeDisabled();
  });
  it('applies display defaults while preserving explicit false and local presentation', () => {
    const { container } = render(
      <ConfigProvider
        components={{
          Alert: { type: 'warning', showIcon: false },
          Badge: { dot: true },
          Card: { size: 'sm', variant: 'muted' },
          Progress: { showInfo: false, active: false },
          Tag: { variant: 'solid', closable: true },
        }}
      >
        <Alert title="Scoped warning" />
        <Badge count={2}>Badge target</Badge>
        <Card title="Scoped card" variant="plain">
          Card body
        </Card>
        <Progress percent={28} aria-label="Scoped progress" />
        <Tag closable={false}>Scoped tag</Tag>
      </ConfigProvider>,
    );
    expect(screen.getByRole('alert')).toHaveClass('leaf-alert--warning');
    expect(container.querySelector('.leaf-alert__icon')).toBeNull();
    expect(container.querySelector('.leaf-badge__indicator')).toHaveClass(
      'leaf-badge__indicator--dot',
    );
    expect(container.querySelector('.leaf-card')).toHaveClass('leaf-card--sm');
    expect(container.querySelector('.leaf-card')).toHaveAttribute('data-leaf-surface', 'plain');
    expect(screen.getByRole('progressbar')).not.toHaveAttribute('data-active');
    expect(container.querySelector('.leaf-tag')).toHaveClass('leaf-tag--solid');
    expect(container.querySelector('.leaf-tag__close')).toBeNull();
  });

  it('isolates implementation-owned loading placeholders from public Skeleton defaults', () => {
    render(
      <ConfigProvider components={{ Skeleton: { loading: true, rows: 8 } }}>
        <Skeleton>
          <span>Standalone loaded content</span>
        </Skeleton>
        <Card title="Ready card">
          <span>Ready card content</span>
        </Card>
      </ConfigProvider>,
    );
    expect(screen.queryByText('Standalone loaded content')).toBeNull();
    expect(screen.getByText('Ready card content')).toBeVisible();
  });

  it('uses inherited callbacks once and replaces them with an instance callback', () => {
    const inherited = vi.fn();
    const local = vi.fn();
    render(
      <ConfigProvider components={{ Alert: { closable: true, onClose: inherited } }}>
        <Alert title="Inherited close" />
        <Alert title="Local close" onClose={local} />
      </ConfigProvider>,
    );
    fireEvent.click(
      within(screen.getByText('Inherited close').closest('.leaf-alert') as HTMLElement).getByRole(
        'button',
      ),
    );
    fireEvent.click(
      within(screen.getByText('Local close').closest('.leaf-alert') as HTMLElement).getByRole(
        'button',
      ),
    );
    expect(inherited).toHaveBeenCalledOnce();
    expect(local).toHaveBeenCalledOnce();
  });
});
