import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it } from 'vitest';
import { Radio, RadioGroup } from './radio';

const options = [
  { label: '浅色', value: 'light' },
  { label: '深色', value: 'dark' },
  { label: '自定义', value: 'custom', disabled: true },
];
describe('RadioGroup', () => {
  it('keeps an empty group visually and semantically unselected', () => {
    render(<RadioGroup label="外观" options={options} />);
    for (const radio of screen.getAllByRole('radio')) {
      expect(radio).not.toBeChecked();
    }
  });

  it('supports native arrow keys, mutual exclusion and group labels', async () => {
    render(<RadioGroup label="外观" options={options} defaultValue="light" />);
    expect(screen.getByRole('group', { name: '外观' })).toBeInTheDocument();
    await userEvent.tab();
    expect(screen.getByRole('radio', { name: '浅色' })).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '深色' })).toBeChecked();
    expect(screen.getByRole('radio', { name: '浅色' })).not.toBeChecked();
    await userEvent.keyboard('{ArrowRight}');
    expect(screen.getByRole('radio', { name: '浅色' })).toBeChecked();
  });
  it('updates controlled values and isolates groups without explicit names', async () => {
    function Example() {
      const [value, setValue] = useState('light');
      return (
        <>
          <RadioGroup
            label="受控外观"
            options={options}
            value={value}
            onChange={(event) => setValue(event.target.value)}
          />
          <RadioGroup label="另一个外观" options={options} defaultValue="light" />
        </>
      );
    }
    render(<Example />);
    const firstGroup = within(screen.getByRole('group', { name: '受控外观' }));
    const secondGroup = within(screen.getByRole('group', { name: '另一个外观' }));
    const firstDark = firstGroup.getByRole('radio', { name: '深色' });
    const secondDark = secondGroup.getByRole('radio', { name: '深色' });
    await userEvent.click(firstDark);
    expect(firstDark).toBeChecked();
    expect(secondGroup.getByRole('radio', { name: '浅色' })).toBeChecked();
    expect(firstDark.getAttribute('name')).not.toEqual(secondDark.getAttribute('name'));
  });
  it('disables every radio when the group is disabled', async () => {
    render(<RadioGroup label="外观" options={options} defaultValue="light" disabled />);
    for (const radio of screen.getAllByRole('radio')) expect(radio).toBeDisabled();
    await userEvent.click(screen.getByRole('radio', { name: '深色' }));
    expect(screen.getByRole('radio', { name: '浅色' })).toBeChecked();
  });
  it('keeps native arrow keys and descriptions with custom indicators', async () => {
    render(
      <form aria-label="Preferences">
        <RadioGroup
          renderIndicator={({ checked }) => (checked ? 'Active' : 'Inactive')}
          name="appearance"
          label="Appearance"
          defaultValue="light"
          options={[
            {
              label: 'Light',
              value: 'light',
              description: 'Bright surface',
              icon: <span>Sun icon</span>,
            },
            { label: 'Dark', value: 'dark', description: 'Dim surface', extra: 'Recommended' },
            { label: 'Custom', value: 'custom', disabled: true },
          ]}
        />
      </form>,
    );
    const light = screen.getByRole('radio', { name: 'Light' });
    const dark = screen.getByRole('radio', { name: 'Dark' });
    expect(dark).toHaveAccessibleDescription('Dim surface Recommended');
    await userEvent.tab();
    expect(light).toHaveFocus();
    await userEvent.keyboard('{ArrowRight}');
    expect(dark).toBeChecked();
    expect(screen.getByText('Active')).toBeInTheDocument();
    expect(dark.closest('label')).toHaveTextContent('Active');
    expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('appearance')).toBe(
      'dark',
    );
    await userEvent.keyboard('{ArrowRight}');
    expect(light).toBeChecked();
    await userEvent.click(screen.getByText('Dim surface'));
    expect(dark).toBeChecked();
  });

  it('supports description on standalone Radio and plain RadioGroup options', async () => {
    render(
      <>
        <Radio name="single" value="email" description="Receive status digest">
          Email alerts
        </Radio>
        <RadioGroup
          label="Delivery"
          defaultValue="fast"
          options={[
            { label: 'Instant', value: 'fast', description: 'Send immediately' },
            { label: 'Digest', value: 'digest', description: 'Batch once per day' },
          ]}
        />
      </>,
    );
    const single = screen.getByRole('radio', { name: 'Email alerts' });
    expect(single).toHaveAccessibleDescription('Receive status digest');
    expect(single.closest('label')).toHaveClass('leaf-radio--described');
    await userEvent.click(screen.getByText('Receive status digest'));
    expect(single).toBeChecked();

    const digest = screen.getByRole('radio', { name: 'Digest' });
    expect(digest).toHaveAccessibleDescription('Batch once per day');
    expect(digest.closest('label')).toHaveClass('leaf-radio--described');
    await userEvent.click(screen.getByText('Batch once per day'));
    expect(digest).toBeChecked();
  });
  it('synchronizes custom content across standalone radios with the same name', async () => {
    const display = ({
      label,
      indicator,
      checked,
    }: import('../shared/choice').ChoiceRenderContext) => (
      <span>
        {label} {checked ? 'yes' : 'no'}
        {indicator}
      </span>
    );
    render(
      <>
        <Radio name="plan" value="a" defaultChecked render={display}>
          A
        </Radio>
        <Radio name="plan" value="b" render={display}>
          B
        </Radio>
      </>,
    );
    await userEvent.click(screen.getByText('B no'));
    expect(screen.getByText('A no')).toBeInTheDocument();
    expect(screen.getByText('B yes')).toBeInTheDocument();
    expect(screen.getByRole('radio', { name: 'B' })).toBeChecked();
  });
});
