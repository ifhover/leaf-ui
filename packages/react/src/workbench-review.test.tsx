import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { Breadcrumb } from './breadcrumb';
import { Button } from './button';
import { ConfigProvider } from './config-provider';
import { Descriptions } from './descriptions';
import { Drawer } from './drawer';
import { Popconfirm } from './popconfirm';

vi.mock('tabbable', async (original) => {
  const actual = await original<typeof import('tabbable')>();
  // jsdom has no layout; real-browser coverage retains visibility checks.
  return {
    ...actual,
    tabbable: (node: HTMLElement) => actual.tabbable(node, { displayCheck: 'none' }),
  };
});

afterEach(() => {
  vi.restoreAllMocks();
});

it('lets keyboard users cancel or confirm a popconfirm and restores trigger focus', async () => {
  const confirm = vi.fn();
  render(
    <ConfigProvider locale="en-US">
      <Popconfirm title="Delete?" onConfirm={confirm}>
        <Button>Delete</Button>
      </Popconfirm>
    </ConfigProvider>,
  );
  const trigger = screen.getByRole('button', { name: 'Delete' });
  trigger.focus();
  await userEvent.keyboard('{Enter}');
  await waitFor(() => expect(screen.getByRole('button', { name: 'Cancel' })).toHaveFocus());
  await userEvent.tab();
  expect(screen.getByRole('button', { name: 'OK' })).toHaveFocus();
  await userEvent.keyboard('{Enter}');
  expect(confirm).toHaveBeenCalledOnce();
  await waitFor(() => expect(trigger).toHaveFocus());
});

it('uses one Drawer surface without section dividers', () => {
  render(
    <Drawer open title="Details">
      Content
    </Drawer>,
  );
  expect(screen.getByRole('dialog')).not.toHaveClass('leaf-drawer--card');
  expect(screen.getByRole('dialog')).not.toHaveClass('leaf-drawer--divided');
});

it('mirrors RTL breadcrumb separator and avoids empty Descriptions headings', () => {
  const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
  try {
    render(
      <ConfigProvider direction="rtl" locale="en-US">
        <Breadcrumb items={[{ title: 'Home', href: '/' }, { title: 'Current' }]} />
        <Descriptions
          extra={<button type="button">Edit</button>}
          items={[{ key: 'a', label: 'Owner', children: 'Leaf' }]}
        />
      </ConfigProvider>,
    );
    expect(document.querySelector('.leaf-breadcrumb__separator svg')).toHaveClass(
      'lucide-chevron-left',
    );
    expect(document.querySelector('.leaf-descriptions__header h3')).toBeNull();
    expect(errorSpy).not.toHaveBeenCalled();
  } finally {
    errorSpy.mockRestore();
  }
});
