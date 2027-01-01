import { render, screen } from '@testing-library/react';
import { createRef } from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ConfigProvider, DataCard } from '../index';

describe('DataCard', () => {
  it('pairs the title and value and forwards the root ref and native attributes', () => {
    const ref = createRef<HTMLDivElement>();
    render(
      <DataCard
        ref={ref}
        className="metric"
        id="visits"
        icon={<svg aria-hidden="true" />}
        title="Visits"
        value={0}
      />,
    );
    expect(ref.current).toHaveAttribute('id', 'visits');
    expect(ref.current).toHaveClass('leaf-data-card', 'metric');
    expect(screen.getByRole('term')).toHaveTextContent('Visits');
    expect(screen.getByRole('definition')).toHaveTextContent('0');
    expect(ref.current?.querySelector('.leaf-data-card__icon')).toHaveAttribute(
      'aria-hidden',
      'true',
    );
    expect(ref.current?.querySelector('.leaf-data-card__icon')).toHaveAttribute(
      'data-color',
      'primary',
    );
    expect(
      ref.current?.querySelector('.leaf-data-card__change, .leaf-data-card__chart'),
    ).toBeNull();
  });

  it('renders supporting content and a separate action with an independent icon color', () => {
    render(
      <ConfigProvider components={{ DataCard: { iconColor: 'info' } }}>
        <DataCard
          title="Orders"
          description={<span>Last 7 days</span>}
          extra={<button type="button">Details</button>}
          icon="Orders icon"
          iconColor="warning"
          value={326}
          change={-8.2}
        />
      </ConfigProvider>,
    );
    const header = screen.getByRole('term');
    expect(header).toContainElement(screen.getByText('Last 7 days'));
    expect(header).toContainElement(screen.getByRole('button', { name: 'Details' }));
    expect(screen.getByText('Orders icon')).toHaveAttribute('data-color', 'warning');
    expect(screen.getByText('-8.2%')).toHaveAttribute('data-direction', 'down');
  });

  it('groups supporting text with the value while keeping the chart or change visible', () => {
    const { rerender } = render(
      <DataCard
        title="Visits"
        value={120}
        description="Last week"
        valueDescription={<span>Up 5.2%</span>}
        chart={<span>Trend</span>}
      />,
    );
    const reading = screen.getByRole('definition');
    expect(reading).toContainElement(screen.getByText('Up 5.2%'));
    expect(reading).toContainElement(screen.getByText('Trend'));
    expect(screen.getByRole('term')).toContainElement(screen.getByText('Last week'));
    rerender(<DataCard title="Visits" value={120} valueDescription="Yesterday" change={5.2} />);
    expect(reading).toHaveTextContent('Yesterday');
    expect(reading).toHaveTextContent('+5.2%');
    expect(screen.queryByText('Trend')).toBeNull();
  });

  it.each([
    [50, '+50%', 'up'],
    [-2.5, '-2.5%', 'down'],
    [0, '0%', 'flat'],
  ] as const)('shows %s as a signed change in place of the chart', (change, label, direction) => {
    render(<DataCard title="Sales" value="1,280" chart={<span>Trend</span>} change={change} />);
    expect(screen.getByText(label)).toHaveAttribute('data-direction', direction);
    expect(screen.queryByText('Trend')).toBeNull();
  });

  it('resolves nested defaults without replacing the card and renders custom charts on the server', () => {
    const view = (change?: number) => (
      <ConfigProvider components={{ DataCard: { icon: 'USD', change: 12 } }}>
        <ConfigProvider components={{ DataCard: { change: -3 } }}>
          <DataCard
            title="Revenue"
            value={<strong>$84</strong>}
            change={change}
            chart={<span>Trend</span>}
          />
        </ConfigProvider>
      </ConfigProvider>
    );
    const { rerender } = render(view());
    const value = screen.getByText('$84');
    expect(screen.getByText('USD')).toBeInTheDocument();
    expect(screen.getByText('-3%')).toBeInTheDocument();
    rerender(view(0));
    expect(screen.getByText('0%')).toBeInTheDocument();
    expect(screen.getByText('$84')).toBe(value);
    rerender(view(Number.NaN));
    expect(screen.getByText('Trend')).toBeInTheDocument();
    expect(
      renderToString(<DataCard title="Sales" value={8} chart={<span>Trend</span>} />),
    ).toContain('Trend');
  });
});
