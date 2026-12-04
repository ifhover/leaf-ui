import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';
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
  it.each(['card', 'list'] as const)(
    'keeps native arrow keys and descriptions in %s choices',
    async (variant) => {
      render(
        <form aria-label="Preferences">
          <RadioGroup
            variant={variant}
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
      expect(new FormData(screen.getByRole('form') as HTMLFormElement).get('appearance')).toBe(
        'dark',
      );
      await userEvent.keyboard('{ArrowRight}');
      expect(light).toBeChecked();
      await userEvent.click(screen.getByText('Dim surface'));
      expect(dark).toBeChecked();
    },
  );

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
    expect(digest.closest('label')).toHaveClass('leaf-radio--described', 'leaf-radio--plain');
    await userEvent.click(screen.getByText('Batch once per day'));
    expect(digest).toBeChecked();
  });

  it('applies --leaf-choice-columns for fixed and responsive card grid columns', () => {
    vi.stubGlobal('matchMedia', (query: string) => ({
      matches:
        query.includes('(min-width: 0px)') ||
        query.includes('(min-width: 576px)') ||
        query.includes('(min-width: 768px)'),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    }));
    try {
      const { container, rerender } = render(
        <RadioGroup
          label="Plans"
          variant="card"
          columns={3}
          options={[
            { label: 'Basic', value: 'basic' },
            { label: 'Pro', value: 'pro' },
            { label: 'Team', value: 'team' },
          ]}
        />,
      );
      const group = container.querySelector<HTMLElement>('.leaf-radio-group');
      expect(group).toHaveAttribute('data-columns', '3');
      expect(group?.style.getPropertyValue('--leaf-choice-columns')).toBe('3');

      rerender(
        <RadioGroup
          label="Plans"
          variant="card"
          columns={{ xs: 1, md: 2, xl: 4 }}
          options={[
            { label: 'Basic', value: 'basic' },
            { label: 'Pro', value: 'pro' },
          ]}
        />,
      );
      expect(group).toHaveAttribute('data-columns', '2');
      expect(group?.style.getPropertyValue('--leaf-choice-columns')).toBe('2');
    } finally {
      vi.unstubAllGlobals();
    }
  });
});
