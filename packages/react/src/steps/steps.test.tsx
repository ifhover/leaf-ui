import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Steps } from '../index';

afterEach(() => {
  vi.restoreAllMocks();
});

describe('Steps', () => {
  it('renders the current segment progress, loading state and read-only steps', async () => {
    const { container, rerender } = render(
      <Steps
        size="sm"
        current={1}
        percent={65}
        loading
        items={[
          { key: '1', title: 'Setup', description: 'Basic config' },
          { key: '2', title: 'Verify' },
          { key: '3', title: 'Done' },
        ]}
      />,
    );
    const list = container.querySelector('.leaf-steps');
    expect(list).toHaveClass('leaf-steps--sm', 'leaf-steps--horizontal');
    const currentStep = screen.getByText('Verify').closest('li');
    expect(currentStep).toHaveAttribute('aria-current', 'step');
    expect(currentStep).toHaveAttribute('aria-busy', 'true');
    expect(container.querySelectorAll('.leaf-steps__track')).toHaveLength(3);
    const track = screen.getByRole('progressbar');
    expect(currentStep).toContainElement(track);
    expect(track).toHaveAccessibleName('Verify');
    expect(track).toHaveAttribute('aria-valuenow', '65');
    expect(track.querySelector('.leaf-steps__progress')).toHaveStyle('--leaf-steps-percent: 65%');
    expect(container.querySelector('.leaf-steps__spinner')).toBeInTheDocument();

    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.click(screen.getByText('Setup'));
    expect(currentStep).toHaveAttribute('aria-current', 'step');

    rerender(
      <Steps
        size="lg"
        direction="vertical"
        items={[{ title: 'One' }, { title: 'Two', status: 'error' }]}
      />,
    );
    expect(list).toHaveClass('leaf-steps--lg', 'leaf-steps--vertical');
    expect(container.querySelector('.leaf-steps__track')).not.toBeInTheDocument();
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
    expect(container.querySelector('[aria-busy]')).not.toBeInTheDocument();
  });

  it('shows horizontal labels above the segments and preserves explicit icons', () => {
    const { container } = render(
      <Steps
        current={1}
        items={[{ title: 'Setup' }, { title: 'Review', icon: <b>R</b> }, { title: 'Done' }]}
      />,
    );
    const steps = screen.getAllByRole('listitem');
    expect(container.querySelectorAll('.leaf-steps__icon')).toHaveLength(1);
    expect(screen.getByText('R')).toBeInTheDocument();
    expect(container.querySelector('.leaf-steps__check')).toBeNull();
    for (const step of steps) {
      expect(step.lastElementChild).toHaveClass('leaf-steps__track');
    }
  });

  it('keeps vertical icons and numbers when completion moves between steps', async () => {
    const items = [
      { title: 'Profile', icon: <b>P</b> },
      { title: 'Verify' },
      { title: 'Invite', status: 'skipped' },
      { title: 'Start', status: 'finish' },
    ] as const;
    const { container, rerender } = render(
      <Steps direction="vertical" current={2} items={items} />,
    );
    const icons = container.querySelectorAll('.leaf-steps__icon');
    expect(icons).toHaveLength(4);
    expect(icons[0]).toContainElement(screen.getByText('P'));
    expect(icons[1]).toHaveTextContent('2');
    expect(icons[2]).toHaveTextContent('3');
    expect(icons[3]).toHaveTextContent('4');
    expect(icons[0]?.querySelector('.leaf-steps__check svg')).toBeInTheDocument();
    expect(icons[1]?.querySelector('.leaf-steps__check svg')).toBeInTheDocument();
    expect(icons[2]?.querySelector('.leaf-steps__check')).toBeNull();
    expect(icons[3]?.querySelector('.leaf-steps__check svg')).toBeInTheDocument();
    expect(container.querySelector('.leaf-steps__track')).toBeNull();
    expect(screen.queryByRole('button')).toBeNull();
    await userEvent.click(screen.getByText('Verify'));
    expect(icons[1]?.querySelector('.leaf-steps__check')).toBeInTheDocument();
    rerender(<Steps direction="vertical" current={1} items={items} />);
    expect(icons[1]).toHaveTextContent('2');
    expect(icons[1]?.querySelector('.leaf-steps__check')).toBeNull();
  });

  it('keeps progress within bounds as the current step changes', () => {
    const items = [{ title: 'Create' }, { title: 'Review' }];
    const { rerender } = render(<Steps items={items} percent={-1} />);
    expect(screen.getByRole('progressbar', { name: 'Create' })).toHaveAttribute(
      'aria-valuenow',
      '0',
    );
    rerender(<Steps items={items} current={1} percent={125} direction="vertical" />);
    const progress = screen.getByRole('progressbar');
    expect(progress).toHaveAccessibleName('Review');
    expect(progress).toHaveAttribute('aria-valuenow', '100');
    rerender(<Steps items={items} current={1} />);
    expect(screen.queryByRole('progressbar')).not.toBeInTheDocument();
  });

  it('uses restrained opacity transition instead of spring scaling on state transitions', () => {
    const animate = vi.fn<
      (
        keyframes: Keyframe[] | PropertyIndexedKeyframes | null,
        options?: number | KeyframeAnimationOptions,
      ) => Animation
    >(() => ({ cancel: vi.fn() }) as unknown as Animation);
    HTMLElement.prototype.animate = animate;
    const { rerender } = render(<Steps current={0} items={[{ title: 'One' }, { title: 'Two' }]} />);
    rerender(<Steps current={1} items={[{ title: 'One' }, { title: 'Two' }]} />);
    expect(animate).toHaveBeenCalled();
    const frames = animate.mock.calls[0]?.[0];
    expect(frames).toEqual([{ opacity: 0.45 }, { opacity: 1 }]);
  });

  it('applies error styling without adding a message or icon', () => {
    const { rerender } = render(
      <Steps status="error" items={[{ title: 'Review', description: 'Verify identity' }]} />,
    );
    const step = screen.getByRole('listitem');
    expect(step).toHaveAttribute('data-status', 'error');
    expect(screen.getByText('Verify identity')).toHaveClass('leaf-steps__description');
    expect(step.querySelector('svg')).toBeNull();
    rerender(<Steps direction="vertical" items={[{ title: 'Review', status: 'error' }]} />);
    expect(step).toHaveAttribute('data-status', 'error');
    expect(step).toHaveTextContent('1Review');
    expect(step.querySelector('svg')).toBeNull();
  });

  it('hides descriptions when a step is skipped in either layout', () => {
    const items = [
      { title: 'Return', status: 'skipped', description: 'Not required' },
      { title: 'Review', description: 'Check details' },
    ] as const;
    const { container, rerender } = render(
      <Steps items={items} labelPlacement="vertical" percent={60} />,
    );
    const list = container.querySelector('.leaf-steps');
    expect(list).toHaveClass('leaf-steps--horizontal', 'leaf-steps--label-vertical');
    expect(screen.getByText('Return').closest('li')).toHaveAttribute('data-status', 'skipped');
    expect(screen.queryByText('Not required')).toBeNull();
    expect(screen.queryByRole('progressbar')).toBeNull();
    expect(screen.getByText('Check details')).toBeInTheDocument();
    rerender(<Steps direction="vertical" labelPlacement="vertical" items={items} />);
    expect(list).toHaveClass('leaf-steps--vertical');
    expect(list).not.toHaveClass('leaf-steps--label-vertical');
    expect(screen.queryByText('Not required')).toBeNull();
    expect(screen.getByText('Check details')).toBeInTheDocument();
  });
});
