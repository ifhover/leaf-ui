import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { Form, FormField } from '../form/form';
import { Checkbox } from './checkbox';
import { CheckboxGroup } from './group';

describe('rich checkbox choices', () => {
  it('reports every controlled selection and allows clearing the last choice with Space', async () => {
    const change = vi.fn();
    function Example() {
      const [value, setValue] = useState<string[]>([]);
      return (
        <CheckboxGroup
          options={['Mail', 'Drive', 'Chat']}
          value={value}
          onChange={(next) => {
            change(next);
            setValue(next);
          }}
        />
      );
    }
    render(<Example />);
    for (const name of ['Mail', 'Drive', 'Chat', 'Mail', 'Drive']) {
      await userEvent.click(screen.getByRole('checkbox', { name }));
    }
    screen.getByRole('checkbox', { name: 'Chat' }).focus();
    await userEvent.keyboard(' ');
    expect(change.mock.calls.map(([value]) => value)).toEqual([
      ['Mail'],
      ['Mail', 'Drive'],
      ['Mail', 'Drive', 'Chat'],
      ['Drive', 'Chat'],
      ['Chat'],
      [],
    ]);
    for (const checkbox of screen.getAllByRole('checkbox')) {
      expect(checkbox).not.toBeChecked();
    }
  });

  it('clicks the whole label, separates its accessible name and description, and retains the native ref', async () => {
    const ref = createRef<HTMLInputElement>();
    const change = vi.fn();
    render(
      <Checkbox
        ref={ref}
        description="Read messages only"
        extra="Recommended"
        icon={<span>Mail icon</span>}
        onChange={change}
      >
        Mailbox
      </Checkbox>,
    );
    const input = screen.getByRole('checkbox', { name: 'Mailbox' });
    expect(input).toHaveAccessibleDescription('Read messages only Recommended');
    expect(ref.current).toBe(input);
    await userEvent.click(screen.getByText('Read messages only'));
    expect(input).toBeChecked();
    await userEvent.keyboard(' ');
    expect(input).not.toBeChecked();
    await userEvent.click(screen.getByText('Recommended'));
    expect(input).toBeChecked();
    expect(change).toHaveBeenCalledTimes(3);
    expect(input).not.toHaveAttribute('variant');
  });

  it('merges field, explicit and option descriptions without confusing their labels', () => {
    render(
      <Form>
        <FormField label="Access" help="Choose a service">
          <p id="external-help">Company policy</p>
          <Checkbox aria-describedby="external-help" description="Read-only">
            Mail
          </Checkbox>
        </FormField>
      </Form>,
    );
    expect(screen.getByRole('checkbox', { name: 'Mail' })).toHaveAccessibleDescription(
      'Company policy Choose a service Read-only',
    );
  });

  it('preserves required validation and native reset when selecting all and clearing all', async () => {
    const { container } = render(
      <form>
        <CheckboxGroup
          legend="Services"
          name="services"
          required
          defaultValue={['mail']}
          options={[
            { value: 'mail', label: 'Mail', description: 'Messages' },
            { value: 'drive', label: 'Drive', description: 'Files' },
            { value: 'chat', label: 'Chat', description: 'Discussions' },
            { value: 'blocked', label: 'Blocked', disabled: true },
          ]}
        />
      </form>,
    );
    const group = within(screen.getByRole('group', { name: 'Services' }));
    const form = container.querySelector('form') as HTMLFormElement;
    expect(new FormData(form).getAll('services')).toEqual(['mail']);
    await userEvent.click(group.getByText('Files'));
    await userEvent.click(group.getByText('Discussions'));
    expect(group.getByRole('checkbox', { name: 'Chat' })).toBeChecked();
    expect(new FormData(form).getAll('services')).toEqual(['mail', 'drive', 'chat']);
    for (const name of ['Mail', 'Drive', 'Chat']) {
      expect(group.getByRole('checkbox', { name })).not.toHaveAttribute('aria-disabled');
      await userEvent.click(group.getByRole('checkbox', { name }));
    }
    expect(new FormData(form).getAll('services')).toEqual([]);
    expect(form.checkValidity()).toBe(false);
    fireEvent.reset(form);
    await waitFor(() => expect(group.getByRole('checkbox', { name: 'Mail' })).toBeChecked());
    await waitFor(() => expect(group.getByRole('checkbox', { name: 'Drive' })).not.toBeChecked());
    expect(group.getByRole('checkbox', { name: 'Blocked' })).toBeDisabled();
    expect(form.checkValidity()).toBe(true);
    await userEvent.click(group.getByText('Messages'));
    expect(form.checkValidity()).toBe(false);
  });
  it('keeps a native input when a custom layout omits the indicator', async () => {
    const { container } = render(
      <form>
        <Checkbox
          name="digest"
          defaultChecked
          render={({ checked, label }) => (
            <strong>
              {label} {checked ? 'On' : 'Off'}
            </strong>
          )}
        >
          Mail
        </Checkbox>
      </form>,
    );
    const input = screen.getByRole('checkbox', { name: 'Mail' });
    expect(screen.getByText('Mail On')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Mail On'));
    expect(input).not.toBeChecked();
    expect(screen.getByText('Mail Off')).toBeInTheDocument();
    container.querySelector('form')?.reset();
    await waitFor(() => expect(screen.getByText('Mail On')).toBeInTheDocument());
  });
  it('keeps the native selection when changing layouts and mounts each slot once', async () => {
    const { rerender } = render(<Checkbox>Mail</Checkbox>);
    const input = screen.getByRole('checkbox', { name: 'Mail' });
    await userEvent.click(input);
    rerender(
      <Checkbox
        description={<em>Weekly digest</em>}
        extra="Optional"
        render={({ label, checked, indicator, description, extra }) => (
          <span>
            {indicator}
            {label} {checked && 'enabled'}
            {description}
            {extra}
          </span>
        )}
      >
        Mail
      </Checkbox>,
    );
    expect(screen.getByRole('checkbox', { name: 'Mail' })).toBe(input);
    expect(input).toBeChecked();
    expect(input).toHaveAccessibleDescription('Weekly digest Optional');
    expect(screen.getByText('Mail enabled')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Weekly digest'));
    expect(input).not.toBeChecked();
    expect(screen.getByText('Optional')).toBeVisible();
  });
  it('exposes mixed state, rendered indicator, and disabled group choices', async () => {
    render(
      <>
        <Checkbox
          indeterminate
          renderIndicator={({ indeterminate }) => (indeterminate ? 'Mixed' : 'All')}
        >
          Select
        </Checkbox>
        <CheckboxGroup
          options={['Mail', { label: 'Other', value: 'other', disabled: true }]}
          render={({ indicator, label }) => (
            <span>
              {label}
              {indicator}
            </span>
          )}
          renderIndicator={({ disabled, checked }) =>
            disabled ? 'Locked' : checked ? 'Added' : 'Add'
          }
        />
      </>,
    );
    expect(screen.getByText('Mixed')).toBeInTheDocument();
    expect(screen.getByText('Locked')).toBeInTheDocument();
    await userEvent.click(screen.getByText('Add'));
    expect(screen.getByRole('checkbox', { name: 'Mail' })).toBeChecked();
    expect(screen.getByText('Added')).toBeInTheDocument();
  });
});
