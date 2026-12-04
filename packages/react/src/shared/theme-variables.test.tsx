import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { CSSProperties } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { testThemes } from '../../tests/fixtures/theme-data';
import { ConfigProvider } from '../config-provider/config-provider';
import { Select } from '../select/select';
import { ScopedPortal } from './scoped-portal';
import { readThemeVariables } from './theme-variables';

afterEach(() => vi.restoreAllMocks());

// Model the browser's guaranteed-invalid computed value and the Firefox case
// where inherited custom properties are absent from computed-style enumeration.
function omitComputedResets() {
  const original = window.getComputedStyle.bind(window);
  vi.spyOn(window, 'getComputedStyle').mockImplementation((element, pseudo) => {
    const computed = original(element, pseudo);
    if (!element.closest('[data-reset-source]')) return computed;
    return new Proxy(computed, {
      get(target, property) {
        if (property === 'length') return 0;
        if (property === 'getPropertyValue')
          return (key: string) => {
            if (key === '--leaf-color-focus' || key === '--leaf-surface-shadow') return '';
            if (key === '--leaf-border-width') return '1px';
            return target.getPropertyValue(key);
          };
        const value = Reflect.get(target, property, target);
        return typeof value === 'function' ? value.bind(target) : value;
      },
    });
  });
}

describe('portal theme resets', () => {
  it('retains non-enumerated resets from composed ancestors without copying application variables', () => {
    omitComputedResets();
    const parent = document.createElement('div');
    parent.setAttribute('data-reset-source', '');
    parent.style.setProperty('--leaf-color-focus', 'initial');
    parent.style.setProperty('--leaf-surface-shadow', 'initial');
    parent.style.setProperty('--leaf-border-width', '1px');
    parent.style.setProperty('--application-secret', 'private');
    const source = parent.appendChild(document.createElement('button'));
    const variables = readThemeVariables(source);
    expect(variables['--leaf-color-focus']).toBe('initial');
    expect(variables['--leaf-surface-shadow']).toBe('initial');
    expect(variables['--leaf-border-width']).toBe('1px');
    expect(variables).not.toHaveProperty('--application-secret');
  });

  it('preserves nested default resets when floating and scoped portals target the outer themed container', async () => {
    omitComputedResets();
    const popupContainer = () => document.querySelector<HTMLElement>('#outer-theme') as HTMLElement;
    render(
      <ConfigProvider id="outer-theme" theme={testThemes.cartoon}>
        <ConfigProvider
          data-reset-source=""
          theme={testThemes.default}
          getPopupContainer={popupContainer}
        >
          <Select
            aria-label="Nested default selection"
            options={[{ value: 'leaf', label: 'Leaf' }]}
          />
          <ScopedPortal>
            <span>Scoped default content</span>
          </ScopedPortal>
        </ConfigProvider>
      </ConfigProvider>,
    );
    const scoped = screen
      .getByText('Scoped default content')
      .closest<HTMLElement>('.leaf-portal-scope');
    expect(scoped?.parentElement).toBe(popupContainer());
    for (const key of ['--leaf-surface-shadow', '--leaf-color-focus'])
      expect(scoped?.style.getPropertyValue(key)).toBe('initial');
    await userEvent.click(screen.getByRole('combobox', { name: 'Nested default selection' }));
    const panel = screen.getByRole('listbox').closest<HTMLElement>('[data-leaf-popup]');
    if (!panel) throw new Error('Select popup missing');
    await waitFor(() => {
      expect(panel.style.getPropertyValue('--leaf-surface-shadow')).toBe('initial');
      expect(panel.style.getPropertyValue('--leaf-color-focus')).toBe('initial');
    });
    expect(panel.parentElement).toBe(popupContainer());
    expect(panel.closest('[data-reset-source]')).toBeNull();
  });

  it('forwards data-leaf-theme across ScopedPortal and FloatingPanel including nested themes', async () => {
    render(
      <ConfigProvider theme={{ appearance: 'dark' }}>
        <ScopedPortal>
          <span>Dark modal scope</span>
        </ScopedPortal>
        <ConfigProvider theme={{ appearance: 'light' }}>
          <ScopedPortal>
            <span>Light modal scope</span>
          </ScopedPortal>
          <Select aria-label="Light select" options={[{ value: 'a', label: 'A' }]} />
        </ConfigProvider>
      </ConfigProvider>,
    );

    expect(
      screen.getByText('Dark modal scope').closest<HTMLElement>('.leaf-portal-scope'),
    ).toHaveAttribute('data-leaf-theme', 'dark');
    expect(
      screen.getByText('Light modal scope').closest<HTMLElement>('.leaf-portal-scope'),
    ).toHaveAttribute('data-leaf-theme', 'light');

    await userEvent.click(screen.getByRole('combobox', { name: 'Light select' }));
    const popup = screen.getByRole('listbox').closest<HTMLElement>('[data-leaf-popup]');
    expect(popup).toHaveAttribute('data-leaf-theme', 'light');
  });

  it('blocks non-provider container component and private variable overrides from leaking into ScopedPortal', async () => {
    render(
      <ConfigProvider
        theme={{
          components: {
            Tabs: { fontSize: 15, indicatorColor: '#112233' },
          },
        }}
      >
        <div
          style={
            {
              '--leaf-component-tabs-font-size': '20px',
              '--leaf-component-tabs-border-color': 'transparent',
              '--leaf-card-padding': '0px',
              '--leaf-tabs-item-padding': '24px',
            } as CSSProperties
          }
        >
          <ScopedPortal>
            <span>Portal isolation target</span>
          </ScopedPortal>
          <Select aria-label="Isolated select" options={[{ value: 'a', label: 'A' }]} />
        </div>
      </ConfigProvider>,
    );

    const scope = screen
      .getByText('Portal isolation target')
      .closest<HTMLElement>('.leaf-portal-scope');
    if (!scope) throw new Error('Portal scope missing');
    expect(scope.style.getPropertyValue('--leaf-component-tabs-font-size')).toBe('15px');
    expect(scope.style.getPropertyValue('--leaf-component-tabs-indicator-color')).toBe('#112233');
    expect(scope.style.getPropertyValue('--leaf-component-tabs-border-color')).toBe('');
    expect(scope.style.getPropertyValue('--leaf-card-padding')).toBe('');
    expect(scope.style.getPropertyValue('--leaf-tabs-item-padding')).toBe('');

    await userEvent.click(screen.getByRole('combobox', { name: 'Isolated select' }));
    const popup = screen.getByRole('listbox').closest<HTMLElement>('[data-leaf-popup]');
    expect(popup?.style.getPropertyValue('--leaf-card-padding')).toBe('');
    expect(popup?.style.getPropertyValue('--leaf-tabs-item-padding')).toBe('');
  });
});
