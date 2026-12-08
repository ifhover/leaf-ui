import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ConfigProvider } from '../config-provider';
import { inertProps } from '../shared/inert';
import { Tree } from '../tree';
import { Tabs } from './tabs';

const animateDescriptor = Object.getOwnPropertyDescriptor(HTMLElement.prototype, 'animate');
afterEach(() => {
  vi.restoreAllMocks();
  if (animateDescriptor) Object.defineProperty(HTMLElement.prototype, 'animate', animateDescriptor);
  else Reflect.deleteProperty(HTMLElement.prototype, 'animate');
});

function animationRecorder() {
  const recorded: { node: HTMLElement; keyframes: Keyframe[]; animation: Animation }[] = [];
  const animate = vi.fn(function (this: HTMLElement, keyframes: Keyframe[]) {
    const animation = {
      playState: 'running',
      cancel: vi.fn(),
      addEventListener: vi.fn(),
    } as unknown as Animation;
    recorded.push({ node: this, keyframes, animation });
    return animation;
  });
  Object.defineProperty(HTMLElement.prototype, 'animate', { configurable: true, value: animate });
  return { animate, recorded };
}

describe('Navigation motion contracts', () => {
  it('keeps one indicator and uses local geometry under external scale and negative RTL scroll offsets', async () => {
    let secondWidth = 120;
    let scrollLeft = -40;
    vi.spyOn(Element.prototype, 'scrollLeft', 'get').mockImplementation(function (this: Element) {
      return this.classList.contains('leaf-tabs__list') ? scrollLeft : 0;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.classList.contains('leaf-tabs__list')) return 150;
      if (this.classList.contains('leaf-tabs__track')) return secondWidth + 74;
      return 100;
    });
    vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockReturnValue(34);
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
      this: HTMLElement,
    ) {
      if (this.classList.contains('leaf-tabs__list')) return new DOMRect(100, 80, 120, 28.8);
      // The list scrolls; the indicator and entries share the inner track's local coordinates.
      // Model a 150px list with 1px borders, a 70px first tab and a 4px gap at 0.8 scale.
      const trackWidth = secondWidth + 74;
      const trackLeft = 100 + (1 + 148 - trackWidth - scrollLeft) * 0.8;
      if (this.classList.contains('leaf-tabs__track'))
        return new DOMRect(trackLeft, 80.8, trackWidth * 0.8, 27.2);
      if (this.dataset.tabKey === 'first')
        return new DOMRect(trackLeft + (secondWidth + 4) * 0.8, 80.8, 56, 27.2);
      if (this.dataset.tabKey === 'second')
        return new DOMRect(trackLeft, 80.8, secondWidth * 0.8, 27.2);
      return new DOMRect(0, 0, 300, 100);
    });
    const { container } = render(
      <ConfigProvider direction="rtl">
        <Tabs
          type="card"
          overflow={false}
          items={[
            { key: 'first', label: 'First', children: <input aria-label="Draft" /> },
            { key: 'second', label: 'Second', children: 'Second content' },
          ]}
        />
      </ConfigProvider>,
    );
    const marker = container.querySelector<HTMLElement>('.leaf-tabs__indicator');
    const geometry = (property: 'x' | 'y' | 'width' | 'height') =>
      Number.parseFloat(marker?.style.getPropertyValue(`--leaf-indicator-${property}`) ?? '');
    expect(geometry('x')).toBeCloseTo(124);
    expect(geometry('y')).toBeCloseTo(0);
    expect(geometry('width')).toBeCloseTo(70);
    expect(geometry('height')).toBeCloseTo(34);
    await userEvent.type(screen.getByRole('textbox'), 'Saved draft');
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(geometry('x')).toBeCloseTo(0);
    expect(geometry('width')).toBeCloseTo(120);
    expect(marker).toHaveAttribute('data-animate', 'true');
    fireEvent.click(screen.getByRole('tab', { name: 'First' }));
    fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
    expect(container.querySelector('.leaf-tabs__indicator')).toBe(marker);
    expect(container.querySelectorAll('.leaf-tabs__indicator')).toHaveLength(1);
    scrollLeft = -20;
    const list = screen.getByRole('tablist');
    fireEvent.scroll(list);
    expect(list.scrollLeft).toBe(-20);
    expect(geometry('x')).toBeCloseTo(0);
    secondWidth = 155;
    fireEvent(window, new Event('resize'));
    await waitFor(() => expect(geometry('width')).toBeCloseTo(155));
    expect(marker).toHaveAttribute('data-animate', 'false');
    fireEvent.click(screen.getByRole('tab', { name: 'First' }));
    expect(geometry('x')).toBeCloseTo(159);
    expect(screen.getByRole('textbox')).toHaveValue('Saved draft');
  });

  it('switches tab content immediately without animating panels or their container', () => {
    const { animate } = animationRecorder();
    render(
      <Tabs
        overflow={false}
        items={[
          { key: 'short', label: 'Short', children: 'Short panel' },
          { key: 'tall', label: 'Tall', children: 'Tall panel' },
        ]}
      />,
    );
    fireEvent.click(screen.getByRole('tab', { name: 'Tall' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Tall panel');
    fireEvent.click(screen.getByRole('tab', { name: 'Short' }));
    expect(screen.getByRole('tabpanel')).toHaveTextContent('Short panel');
    expect(animate).not.toHaveBeenCalled();
  });

  it('keeps RTL card tabs selection aligned while skipping disabled items', async () => {
    render(
      <ConfigProvider direction="rtl">
        <Tabs
          type="card"
          items={[
            { key: 'first', label: 'First' },
            { key: 'disabled', label: 'Disabled', disabled: true },
            { key: 'last', label: 'Last' },
          ]}
        />
      </ConfigProvider>,
    );
    screen.getByRole('tab', { name: 'First' }).focus();
    await userEvent.keyboard('{ArrowLeft}');
    expect(screen.getByRole('tab', { name: 'Last' })).toHaveFocus();
    expect(screen.getByRole('tab', { name: 'Last' })).toHaveAttribute('aria-selected', 'true');
  });

  it('reveals tree children without losing their state and makes closed groups inert', async () => {
    const data = [
      {
        key: 'root',
        title: 'Root',
        children: [{ key: 'draft', title: <input aria-label="Tree draft" /> }],
      },
    ];
    const { container } = render(<Tree data={data} defaultExpandedKeys={['root']} />);
    const draft = screen.getByRole('textbox', { name: 'Tree draft' });
    await userEvent.type(draft, 'Saved');
    fireEvent.click(screen.getByRole('button', { name: '收起 Root' }));
    const group = container.querySelector('.leaf-tree__group');
    expect(group).toHaveAttribute('inert');
    expect(group).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryByRole('textbox')).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: '展开 Root' }));
    expect(screen.getByRole('textbox')).toBe(draft);
    expect(draft).toHaveValue('Saved');
  });

  it('restores tab indicator geometry after ancestor inert or hidden masks are cleared', async () => {
    const widthSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('leaf-tabs__track') ? 240 : 80;
      });
    const heightSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return 36;
      });
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains('leaf-tabs__track')) return new DOMRect(0, 0, 240, 36);
        if (this.hasAttribute('data-leaf-indicator-item')) {
          return this.dataset.tabKey === 'second'
            ? new DOMRect(96, 0, 100, 36)
            : new DOMRect(16, 0, 80, 36);
        }
        return new DOMRect(0, 0, 240, 36);
      });
    try {
      const tabs = (
        <Tabs
          type="segmented"
          items={[
            { key: 'first', label: 'First' },
            { key: 'second', label: 'Second' },
          ]}
        />
      );
      const { container, rerender } = render(
        <div {...inertProps(true)} style={{ visibility: 'hidden' }}>
          <div>{tabs}</div>
        </div>,
      );
      const shell = container.firstElementChild as HTMLElement;
      expect(shell).toHaveAttribute('inert');
      const marker = container.querySelector<HTMLElement>('.leaf-tabs__indicator');
      expect(marker?.dataset.visible).toBe('false');

      rerender(
        <div>
          <div>{tabs}</div>
        </div>,
      );
      expect(shell).not.toHaveAttribute('inert');
      await waitFor(() => {
        expect(marker?.dataset.visible).toBe('true');
      });
      expect(marker?.dataset.animate).toBe('false');
      expect(marker?.style.getPropertyValue('--leaf-indicator-x')).toBe('16px');
      expect(marker?.style.getPropertyValue('--leaf-indicator-width')).toBe('80px');

      rerender(
        <div hidden>
          <div>{tabs}</div>
        </div>,
      );
      expect(shell).toHaveAttribute('hidden');
      await waitFor(() => {
        expect(marker?.dataset.visible).toBe('false');
      });

      rerender(
        <div>
          <div>{tabs}</div>
        </div>,
      );
      expect(shell).not.toHaveAttribute('hidden');
      await waitFor(() => {
        expect(marker?.dataset.visible).toBe('true');
      });
      expect(marker?.style.getPropertyValue('--leaf-indicator-x')).toBe('16px');
      expect(marker?.style.getPropertyValue('--leaf-indicator-width')).toBe('80px');
    } finally {
      widthSpy.mockRestore();
      heightSpy.mockRestore();
      rectSpy.mockRestore();
    }
  });

  it('measures moving indicator for line tabs and animates on tab switch', async () => {
    const widthSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('leaf-tabs__track') ? 200 : 60;
      });
    const heightSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return 46;
      });
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains('leaf-tabs__track')) return new DOMRect(0, 0, 200, 46);
        if (this.hasAttribute('data-leaf-indicator-item')) {
          return this.dataset.tabKey === 'second'
            ? new DOMRect(92, 0, 70, 46)
            : new DOMRect(0, 0, 60, 46);
        }
        return new DOMRect(0, 0, 200, 46);
      });
    try {
      const { container } = render(
        <Tabs
          items={[
            { key: 'first', label: 'First' },
            { key: 'second', label: 'Second' },
          ]}
        />,
      );
      const marker = container.querySelector<HTMLElement>('.leaf-tabs__indicator');
      await waitFor(() => {
        expect(marker?.dataset.visible).toBe('true');
      });
      expect(marker?.dataset.animate).toBe('false');
      expect(marker?.style.getPropertyValue('--leaf-indicator-x')).toBe('0px');
      expect(marker?.style.getPropertyValue('--leaf-indicator-width')).toBe('60px');

      fireEvent.click(screen.getByRole('tab', { name: 'Second' }));
      await waitFor(() => {
        expect(marker?.dataset.animate).toBe('true');
      });
      expect(marker?.style.getPropertyValue('--leaf-indicator-x')).toBe('92px');
      expect(marker?.style.getPropertyValue('--leaf-indicator-width')).toBe('70px');
    } finally {
      widthSpy.mockRestore();
      heightSpy.mockRestore();
      rectSpy.mockRestore();
    }
  });

  it('keeps actual subpixel indicator height instead of treating offset rounding as external scale', async () => {
    const widthSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetWidth', 'get')
      .mockImplementation(function (this: HTMLElement) {
        return this.classList.contains('leaf-tabs__track') ? 200 : 80;
      });
    const heightSpy = vi
      .spyOn(HTMLElement.prototype, 'offsetHeight', 'get')
      .mockImplementation(() => 48);
    const rectSpy = vi
      .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
      .mockImplementation(function (this: HTMLElement) {
        if (this.classList.contains('leaf-tabs__track')) return new DOMRect(0, 0, 200, 47.6);
        if (this.hasAttribute('data-leaf-indicator-item')) return new DOMRect(0, 0, 80, 47.6);
        return new DOMRect(0, 0, 200, 47.6);
      });
    try {
      const { container } = render(
        <Tabs
          items={[
            { key: 'first', label: 'First' },
            { key: 'second', label: 'Second' },
          ]}
        />,
      );
      const marker = container.querySelector<HTMLElement>('.leaf-tabs__indicator');
      await waitFor(() => {
        expect(marker?.dataset.visible).toBe('true');
      });
      expect(marker?.style.getPropertyValue('--leaf-indicator-height')).toBe('47.6px');
    } finally {
      widthSpy.mockRestore();
      heightSpy.mockRestore();
      rectSpy.mockRestore();
    }
  });
});
