import { type LeafComponentDefaults, Menu, type MenuProps } from '../src';
import { Menu as SubpathMenu } from '../src/menu';

export function menuTypeContracts() {
  const items = [{ key: 'home', label: 'Home' }];
  const inline = <Menu items={items} />;
  const collapsed = <SubpathMenu items={items} collapsed popupClassName="sidebar-popup" />;
  const props: MenuProps = { items, className: 'sidebar', popupClassName: 'sidebar-popup' };
  const defaults: LeafComponentDefaults = { Menu: { popupClassName: 'sidebar-popup' } };
  // @ts-expect-error Menu uses class names for custom selection styles.
  const invalidMenu = <Menu items={items} variant="raised" />;
  // @ts-expect-error Regional defaults also omit the removed variant.
  const invalidDefaults: LeafComponentDefaults = { Menu: { variant: 'primary' } };
  return { inline, collapsed, props, defaults, invalidMenu, invalidDefaults };
}
